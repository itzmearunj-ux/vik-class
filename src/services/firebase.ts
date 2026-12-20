import { getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
} from 'firebase/auth';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
};

export const isFirebaseConfigured = !!(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.appId
);

let app: any = null;
let auth: any = null;
let confirmation: ConfirmationResult | null = null;

function ensureInit() {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured');
  if (!app) {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    auth = getAuth(app as any);
    (auth as any).settings.appVerificationDisabledForTesting = false;
  }
  return auth;
}

// Web-only: Firebase phone auth needs reCAPTCHA + DOM
export async function sendFirebaseOtp(phoneDigits: string, name = ''): Promise<void> {
  if (Platform.OS !== 'web') throw new Error('Firebase OTP is web-only for now');
  const authInstance = ensureInit();

  // Invisible reCAPTCHA verifier bound to a container div
  const containerId = 'bloom-recaptcha-container';
  let container = document.getElementById(containerId);
  if (!container) {
    container = document.createElement('div');
    container.id = containerId;
    container.style.display = 'none';
    document.body.appendChild(container);
  }

  const verifier = new RecaptchaVerifier(authInstance, containerId, {
    size: 'invisible',
  });

  confirmation = await signInWithPhoneNumber(
    authInstance,
    `+91${phoneDigits}`,
    verifier,
  );
  void name;
}

export async function confirmFirebaseOtp(code: string): Promise<string> {
  if (!confirmation) throw new Error('No OTP request pending — request a new one');
  const cred = await confirmation.confirm(code.trim());
  return cred.user.getIdToken();
}
