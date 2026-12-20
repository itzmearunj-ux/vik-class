// Runtime config — set via EXPO_PUBLIC_* env vars or app.config.js extras.
export const config = {
  // Base URL of the Bloom API. On web leave empty to use same-origin /api
  // (the static server proxies /api -> localhost:3001). On native builds set
  // EXPO_PUBLIC_API_URL to your deployed backend.
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? '',

  // Razorpay publishable key (safe to embed in client). Real order creation
  // and signature verification happen on the server with the secret key.
  razorpayKeyId: process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID ?? '',
};
