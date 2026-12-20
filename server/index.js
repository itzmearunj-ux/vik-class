// Bloom Class demo backend — zero dependencies (Node 18+).
// Real Razorpay activates when RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET are set
// in server/.env or the environment. Otherwise orders/payments are simulated.

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const dns = require('dns');

// MSG91 IP-whitelists the caller's IPv4 — prefer IPv4 so verify/resend aren't blocked
dns.setDefaultResultOrder('ipv4first');

const PORT = process.env.PORT || 3001;

// --- tiny .env loader (no deps) — must run before reading env vars ---
try {
  const envFile = path.join(__dirname, '.env');
  if (fs.existsSync(envFile)) {
    for (const line of fs.readFileSync(envFile, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
} catch {}

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || '';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';
const USE_REAL_RAZORPAY = !!(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET);

const MSG91_AUTHKEY = process.env.MSG91_AUTHKEY || '';
const MSG91_TEMPLATE_ID = process.env.MSG91_TEMPLATE_ID || '';
const MSG91_OTP_LENGTH = process.env.MSG91_OTP_LENGTH || '6';
const MSG91_OTP_EXPIRY = process.env.MSG91_OTP_EXPIRY || '10';
const USE_MSG91 = !!MSG91_AUTHKEY;

// Admin panel credentials — override via server/.env
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'vik123';

function isAdmin(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  return db.adminTokens.some((t) => t.token === token);
}

function userFromReq(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!token) return null;
  return db.users.find((u) => u.token === token) || null;
}

const COURSE_FIELDS = [
  'classLevel', 'title', 'badge', 'originalPrice', 'price', 'subjects',
  'startDate', 'endDate', 'mode', 'students', 'rating', 'teacher',
  'description', 'curriculum', 'nextLive',
];

function sanitizeCourse(input) {
  const out = {};
  for (const f of COURSE_FIELDS) {
    if (input[f] !== undefined) out[f] = input[f];
  }
  out.id = input.id || `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  out.classLevel = parseInt(out.classLevel, 10) || 1;
  out.price = Number(out.price) || 0;
  out.originalPrice = out.originalPrice != null ? Number(out.originalPrice) : undefined;
  out.subjects = Array.isArray(out.subjects) ? out.subjects.map(String) : [];
  out.curriculum = Array.isArray(out.curriculum) ? out.curriculum.map(String) : [];
  out.students = Number(out.students) || 0;
  out.rating = Number(out.rating) || 4.5;
  out.title = String(out.title || 'Untitled course');
  out.teacher = String(out.teacher || 'Bloom Educator');
  out.description = String(out.description || '');
  out.mode = String(out.mode || 'Live Interactive');
  out.startDate = String(out.startDate || '');
  out.endDate = String(out.endDate || '');
  out.badge = ['Free', 'Hot'].includes(out.badge) ? out.badge : undefined;
  if (out.nextLive && typeof out.nextLive === 'object') {
    out.nextLive = {
      id: `s-${out.id}`,
      time: String(out.nextLive.time || ''),
      topic: String(out.nextLive.topic || ''),
      teacher: String(out.nextLive.teacher || out.teacher),
    };
  } else {
    delete out.nextLive;
  }
  return out;
}

const DATA_FILE = path.join(__dirname, 'data.json');
let db = { users: [], orders: [], enrollments: [], pendingOtps: {} };
try {
  if (fs.existsSync(DATA_FILE)) db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
} catch {}
db.users = db.users || [];
db.orders = db.orders || [];
db.enrollments = db.enrollments || [];
db.pendingOtps = db.pendingOtps || {};
db.courses = db.courses || [];
db.adminTokens = db.adminTokens || [];
const save = () => fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));

const json = (res, code, body) => {
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  });
  res.end(JSON.stringify(body));
};

const readBody = (req) =>
  new Promise((resolve) => {
    let data = '';
    req.on('data', (c) => (data += c));
    req.on('end', () => {
      try {
        resolve(JSON.parse(data || '{}'));
      } catch {
        resolve({});
      }
    });
  });

// --- MSG91 OTP helpers (only used when authkey + template_id configured) ---
function normalizePhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length === 10 ? `91${digits}` : digits;
}

async function msg91SendOtp(mobile) {
  const params = new URLSearchParams({
    mobile,
    otp_length: MSG91_OTP_LENGTH,
    otp_expiry: MSG91_OTP_EXPIRY,
    unicode: '0',
  });
  if (MSG91_TEMPLATE_ID) params.set('template_id', MSG91_TEMPLATE_ID);
  const r = await fetch(`https://control.msg91.com/api/v5/otp?${params}`, {
    method: 'POST',
    headers: { authkey: MSG91_AUTHKEY, 'Content-Type': 'application/json' },
    body: '{}',
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data?.type === 'error') {
    throw new Error(data?.message || 'Failed to send OTP');
  }
  return data?.request_id;
}

async function msg91VerifyOtp(mobile, otp) {
  const params = new URLSearchParams({ mobile, otp: String(otp) });
  const r = await fetch(`https://control.msg91.com/api/v5/otp/verify?${params}`, {
    headers: { authkey: MSG91_AUTHKEY },
  });
  const data = await r.json().catch(() => ({}));
  return data?.type === 'success';
}

// Resend the same OTP — retrytype 'text' (SMS) or 'voice' (default). Max 2 retries.
async function msg91ResendOtp(mobile, retrytype = 'text') {
  const params = new URLSearchParams({
    authkey: MSG91_AUTHKEY,
    mobile,
    retrytype,
  });
  const r = await fetch(`https://control.msg91.com/api/v5/otp/retry?${params}`);
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data?.type === 'error') {
    throw new Error(data?.message || 'Failed to resend OTP');
  }
  return data;
}

// --- Firebase ID token verification (zero-dep: RS256 JWT vs Google certs) ---
const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || '';
let googleCerts = null;
let googleCertsAt = 0;

async function getGoogleCerts() {
  if (googleCerts && Date.now() - googleCertsAt < 60 * 60 * 1000) return googleCerts;
  const r = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',
  );
  if (!r.ok) throw new Error('Failed to fetch Google certs');
  googleCerts = await r.json();
  googleCertsAt = Date.now();
  return googleCerts;
}

function b64urlToBuffer(s) {
  return Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

async function verifyFirebaseToken(idToken) {
  if (!FIREBASE_PROJECT_ID) throw new Error('FIREBASE_PROJECT_ID not configured');
  const parts = String(idToken).split('.');
  if (parts.length !== 3) throw new Error('Malformed token');
  const [h, p, s] = parts;
  const header = JSON.parse(b64urlToBuffer(h).toString());
  const payload = JSON.parse(b64urlToBuffer(p).toString());

  const certs = await getGoogleCerts();
  const cert = certs[header.kid];
  if (!cert) throw new Error('Unknown signing key');

  const ok = crypto.verify(
    'RSA-SHA256',
    Buffer.from(`${h}.${p}`),
    cert,
    b64urlToBuffer(s),
  );
  if (!ok) throw new Error('Bad signature');

  const now = Math.floor(Date.now() / 1000);
  const expectedIss = `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`;
  if (payload.iss !== expectedIss) throw new Error('Wrong issuer');
  if (payload.aud !== FIREBASE_PROJECT_ID) throw new Error('Wrong audience');
  if (!payload.exp || payload.exp < now) throw new Error('Token expired');
  if (payload.firebase?.sign_in_provider !== 'phone') {
    // allow any provider that verified a phone
    if (!payload.phone_number) throw new Error('Not a phone-auth token');
  }
  return payload;
}

// --- Razorpay helpers (only used when keys configured) ---
async function razorpayCreateOrder({ amount, receipt }) {
  const auth = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');
  const r = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: Math.round(amount * 100), // paise
      currency: 'INR',
      receipt,
      payment_capture: 1,
    }),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data?.error?.description || 'Razorpay order failed');
  return data;
}

function razorpayVerifySignature(orderId, paymentId, signature) {
  const expected = crypto
    .createHmac('sha256', RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return expected === signature;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (req.method === 'OPTIONS') return json(res, 204, {});
  if (url.pathname === '/api/health') {
    return json(res, 200, {
      ok: true,
      razorpay: USE_REAL_RAZORPAY ? 'live' : 'mock',
      msg91: USE_MSG91 ? 'live' : 'dev',
    });
  }

  // Auth: request OTP — real SMS via MSG91 when configured, dev OTP otherwise
  if (url.pathname === '/api/auth/request-otp' && req.method === 'POST') {
    const { phone } = await readBody(req);
    const mobile = normalizePhone(phone);
    if (mobile.length < 12) return json(res, 400, { error: 'Invalid phone number' });

    if (USE_MSG91) {
      try {
        const requestId = await msg91SendOtp(mobile);
        console.log(`[auth] MSG91 OTP sent to ${mobile} (request_id: ${requestId})`);
        return json(res, 200, { ok: true, requestId, sms: true });
      } catch (e) {
        return json(res, 502, { error: e.message || 'Failed to send OTP' });
      }
    }

    // Dev fallback: generate OTP locally and return it (no SMS sent)
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    db.pendingOtps[mobile] = { otp, expires: Date.now() + 10 * 60 * 1000 };
    save();
    console.log(`[auth] DEV OTP for ${mobile}: ${otp}`);
    return json(res, 200, { ok: true, otp, dev: true });
  }

  // Auth: resend OTP — MSG91 retry (same OTP) or regenerate dev OTP
  if (url.pathname === '/api/auth/resend-otp' && req.method === 'POST') {
    const { phone, channel } = await readBody(req);
    const mobile = normalizePhone(phone);
    if (mobile.length < 12) return json(res, 400, { error: 'Invalid phone number' });

    if (USE_MSG91) {
      try {
        await msg91ResendOtp(mobile, channel === 'voice' ? 'voice' : 'text');
        return json(res, 200, { ok: true, sms: true });
      } catch {
        // MSG91 retry needs a template-bound OTP — fall back to a fresh OTP
        try {
          const requestId = await msg91SendOtp(mobile);
          console.log(`[auth] MSG91 OTP re-sent to ${mobile} (request_id: ${requestId})`);
          return json(res, 200, { ok: true, sms: true });
        } catch (e) {
          return json(res, 502, { error: e.message || 'Failed to resend OTP' });
        }
      }
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    db.pendingOtps[mobile] = { otp, expires: Date.now() + 10 * 60 * 1000 };
    save();
    console.log(`[auth] DEV OTP resend for ${mobile}: ${otp}`);
    return json(res, 200, { ok: true, otp, dev: true });
  }

  // Auth: verify OTP → user + token
  if (url.pathname === '/api/auth/verify' && req.method === 'POST') {
    const { name, phone, otp } = await readBody(req);
    const mobile = normalizePhone(phone);
    if (!otp) return json(res, 400, { error: 'OTP required' });

    let verified = false;
    if (USE_MSG91) {
      try {
        verified = await msg91VerifyOtp(mobile, otp);
      } catch {
        return json(res, 502, { error: 'OTP verification failed' });
      }
    } else {
      const pending = db.pendingOtps[mobile];
      verified = !!pending && pending.otp === String(otp) && pending.expires > Date.now();
      if (verified) delete db.pendingOtps[mobile];
    }
    if (!verified) return json(res, 400, { error: 'Incorrect or expired OTP' });

    let user = db.users.find((u) => u.phone === mobile || u.phone === String(phone).replace(/\D/g, ''));
    if (!user) {
      user = { id: `u${Date.now()}`, name: name || 'Student', phone: mobile, createdAt: Date.now() };
      db.users.push(user);
    }
    // One active session token per user — stored server-side for auth
    user.token = crypto.randomBytes(24).toString('hex');
    user.name = user.name && user.name !== 'Student' ? user.name : (name || user.name);
    save();
    return json(res, 200, { ok: true, token: user.token, user: { id: user.id, name: user.name, phone: user.phone } });
  }

  // Auth: Firebase phone sign-in — verifies Google ID token, issues session
  if (url.pathname === '/api/auth/firebase' && req.method === 'POST') {
    const { idToken, name } = await readBody(req);
    if (!idToken) return json(res, 400, { error: 'idToken required' });
    let payload;
    try {
      payload = await verifyFirebaseToken(idToken);
    } catch (e) {
      return json(res, 401, { error: e.message || 'Invalid token' });
    }
    const phone = String(payload.phone_number || '').replace(/\D/g, '');
    if (!phone) return json(res, 400, { error: 'No phone number in token' });
    const mobile = normalizePhone(phone);

    let user = db.users.find((u) => u.phone === mobile);
    if (!user) {
      user = { id: `u${Date.now()}`, name: name || 'Student', phone: mobile, createdAt: Date.now() };
      db.users.push(user);
    }
    if (name && (!user.name || user.name === 'Student')) user.name = name;
    user.token = crypto.randomBytes(24).toString('hex');
    save();
    return json(res, 200, {
      ok: true,
      token: user.token,
      user: { id: user.id, name: user.name, phone: user.phone },
    });
  }

  // Logout — invalidate the session token
  if (url.pathname === '/api/auth/logout' && req.method === 'POST') {
    const user = userFromReq(req);
    if (user) {
      delete user.token;
      save();
    }
    return json(res, 200, { ok: true });
  }

  // Current user profile + enrollments (requires Bearer token)
  if (url.pathname === '/api/me' && req.method === 'GET') {
    const user = userFromReq(req);
    if (!user) return json(res, 401, { error: 'Not signed in' });
    const enrollments = db.enrollments
      .filter((e) => e.userId === user.id)
      .map((e) => e.courseId);
    return json(res, 200, {
      user: { id: user.id, name: user.name, phone: user.phone },
      enrollments,
    });
  }

  // Create order for a course
  if (url.pathname === '/api/orders' && req.method === 'POST') {
    const { courseId, amount, currency = 'INR' } = await readBody(req);
    if (!courseId || !amount) return json(res, 400, { error: 'courseId and amount required' });
    const receipt = `rcpt_${Date.now()}`;
    try {
      if (USE_REAL_RAZORPAY) {
        const order = await razorpayCreateOrder({ amount, receipt });
        db.orders.push({ id: order.id, courseId, amount, status: 'created', createdAt: Date.now() });
        save();
        return json(res, 200, {
          orderId: order.id,
          amount: order.amount,
          currency: order.currency,
          keyId: RAZORPAY_KEY_ID,
          live: true,
        });
      }
      // Simulated order
      const orderId = `order_mock_${Date.now()}`;
      db.orders.push({ id: orderId, courseId, amount, status: 'created', createdAt: Date.now() });
      save();
      return json(res, 200, {
        orderId,
        amount: Math.round(amount * 100),
        currency,
        keyId: 'mock',
        live: false,
      });
    } catch (e) {
      return json(res, 502, { error: e.message });
    }
  }

  // Verify payment signature (real) or accept mock
  if (url.pathname === '/api/payments/verify' && req.method === 'POST') {
    const { orderId, paymentId, signature } = await readBody(req);
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return json(res, 404, { error: 'Order not found' });
    if (USE_REAL_RAZORPAY) {
      if (!razorpayVerifySignature(orderId, paymentId, signature)) {
        order.status = 'failed';
        save();
        return json(res, 400, { error: 'Invalid signature' });
      }
    }
    order.status = 'paid';
    save();
    return json(res, 200, { ok: true, status: 'paid' });
  }

  // Enroll user in course — requires a valid session token
  if (url.pathname === '/api/enrollments' && req.method === 'POST') {
    const user = userFromReq(req);
    if (!user) return json(res, 401, { error: 'Sign in required' });
    const { courseId, paymentId } = await readBody(req);
    if (!courseId) return json(res, 400, { error: 'courseId required' });
    const existing = db.enrollments.find(
      (e) => e.courseId === courseId && e.userId === user.id,
    );
    if (!existing) {
      db.enrollments.push({
        courseId,
        paymentId: paymentId || 'free',
        userId: user.id,
        createdAt: Date.now(),
      });
      save();
    }
    return json(res, 200, { ok: true });
  }

  // Video room token (mock — real providers need server-side secret)
  if (url.pathname === '/api/video/token' && req.method === 'POST') {
    const { sessionId } = await readBody(req);
    const token = crypto.randomBytes(16).toString('hex');
    return json(res, 200, { ok: true, token, room: `bloom-${sessionId}`, provider: 'mock' });
  }

  // ---- Admin: login ----
  if (url.pathname === '/api/admin/login' && req.method === 'POST') {
    const { username, password } = await readBody(req);
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      const token = crypto.randomBytes(24).toString('hex');
      db.adminTokens.push({ token, createdAt: Date.now() });
      save();
      return json(res, 200, { ok: true, token });
    }
    return json(res, 401, { error: 'Invalid credentials' });
  }

  // ---- Courses: public list of admin-added courses ----
  if (url.pathname === '/api/courses' && req.method === 'GET') {
    return json(res, 200, { courses: db.courses });
  }

  // ---- Admin: course CRUD ----
  if (url.pathname.startsWith('/api/admin/courses')) {
    if (!isAdmin(req)) return json(res, 401, { error: 'Admin login required' });

    if (req.method === 'POST' && url.pathname === '/api/admin/courses') {
      const body = await readBody(req);
      const course = sanitizeCourse(body);
      db.courses.push(course);
      save();
      return json(res, 200, { ok: true, course });
    }

    const match = url.pathname.match(/^\/api\/admin\/courses\/([^/]+)$/);
    if (match) {
      const id = decodeURIComponent(match[1]);
      const idx = db.courses.findIndex((c) => c.id === id);

      // Upsert: editing a built-in course stores an override with the same id
      if (req.method === 'PUT') {
        const body = await readBody(req);
        const merged = sanitizeCourse({ ...(idx >= 0 ? db.courses[idx] : {}), ...body, id });
        if (idx >= 0) db.courses[idx] = merged;
        else db.courses.push(merged);
        save();
        return json(res, 200, { ok: true, course: merged });
      }
      if (idx === -1) return json(res, 404, { error: 'Course not found' });
      if (req.method === 'DELETE') {
        db.courses.splice(idx, 1);
        save();
        return json(res, 200, { ok: true });
      }
    }
    return json(res, 404, { error: 'Not found' });
  }

  json(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`Bloom API on http://localhost:${PORT} (razorpay: ${USE_REAL_RAZORPAY ? 'LIVE' : 'mock'})`);
});
