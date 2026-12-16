import { config } from '../config';
import { Platform } from 'react-native';
import { Course } from '../data/courses';

function base(): string {
  // Web: same-origin relative path (works through the tunnel/static server).
  // Native: needs absolute URL via EXPO_PUBLIC_API_URL.
  if (Platform.OS === 'web') return '/api';
  return config.apiUrl ? `${config.apiUrl}/api` : 'http://localhost:3001/api';
}

async function req<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${base()}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data as T;
}

async function authedReq<T = any>(token: string, path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${base()}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data as T;
}

async function adminReq<T = any>(path: string, token: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${base()}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data as T;
}

export const api = {
  health: () => req<{ ok: boolean; razorpay: string }>('/health'),

  requestOtp: (phone: string) =>
    req<{ ok: boolean; otp?: string; requestId?: string; sms?: boolean; dev?: boolean }>(
      '/auth/request-otp',
      { method: 'POST', body: JSON.stringify({ phone }) },
    ),

  resendOtp: (phone: string, channel?: 'text' | 'voice') =>
    req<{ ok: boolean; otp?: string; dev?: boolean }>('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, channel }),
    }),

  verifyOtp: (name: string, phone: string, otp: string) =>
    req<{ ok: boolean; token: string; user: { id: string; name: string; phone: string } }>(
      '/auth/verify',
      { method: 'POST', body: JSON.stringify({ name, phone, otp }) },
    ),

  firebaseSignIn: (idToken: string, name?: string) =>
    req<{ ok: boolean; token: string; user: { id: string; name: string; phone: string } }>(
      '/auth/firebase',
      { method: 'POST', body: JSON.stringify({ idToken, name }) },
    ),

  logout: (token: string) =>
    authedReq<{ ok: boolean }>(token, '/auth/logout', { method: 'POST' }),

  me: (token: string) =>
    authedReq<{ user: { id: string; name: string; phone: string }; enrollments: string[] }>(
      token,
      '/me',
    ),

  createOrder: (courseId: string, amountInr: number) =>
    req<{
      orderId: string;
      amount: number;
      currency: string;
      keyId: string;
      live: boolean;
    }>('/orders', {
      method: 'POST',
      body: JSON.stringify({ courseId, amount: amountInr }),
    }),

  verifyPayment: (orderId: string, paymentId: string, signature: string) =>
    req<{ ok: boolean; status: string }>('/payments/verify', {
      method: 'POST',
      body: JSON.stringify({ orderId, paymentId, signature }),
    }),

  enroll: (token: string, courseId: string, paymentId?: string) =>
    authedReq<{ ok: boolean }>(token, '/enrollments', {
      method: 'POST',
      body: JSON.stringify({ courseId, paymentId }),
    }),

  videoToken: (sessionId: string) =>
    req<{ ok: boolean; token: string; room: string; provider: string }>('/video/token', {
      method: 'POST',
      body: JSON.stringify({ sessionId }),
    }),

  // ---- Courses (admin-added, public read) ----
  getCourses: () => req<{ courses: Course[] }>('/courses'),

  // ---- Admin ----
  adminLogin: (username: string, password: string) =>
    req<{ ok: boolean; token: string }>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  adminCreateCourse: (token: string, course: Partial<Course>) =>
    adminReq<{ ok: boolean; course: Course }>('/admin/courses', token, {
      method: 'POST',
      body: JSON.stringify(course),
    }),
  adminUpdateCourse: (token: string, id: string, course: Partial<Course>) =>
    adminReq<{ ok: boolean; course: Course }>(`/admin/courses/${encodeURIComponent(id)}`, token, {
      method: 'PUT',
      body: JSON.stringify(course),
    }),
  adminDeleteCourse: (token: string, id: string) =>
    adminReq<{ ok: boolean }>(`/admin/courses/${encodeURIComponent(id)}`, token, {
      method: 'DELETE',
    }),
};
