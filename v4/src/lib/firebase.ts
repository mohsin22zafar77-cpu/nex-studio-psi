import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
const configured = Boolean(config.apiKey && config.projectId && config.appId);
export const firebaseApp = configured ? (getApps().length ? getApp() : initializeApp(config)) : null;
export const db = firebaseApp ? getFirestore(firebaseApp) : null;
// Configure App Check with a reCAPTCHA v3 site key before production launch.
let appCheckInitialized = false;
export function enableAppCheck(siteKey: string) {
  if (!firebaseApp || !siteKey || appCheckInitialized) return;
  initializeAppCheck(firebaseApp, { provider: new ReCaptchaV3Provider(siteKey), isTokenAutoRefreshEnabled: true });
  appCheckInitialized = true;
}
const appCheckSiteKey = import.meta.env.VITE_FIREBASE_APPCHECK_SITE_KEY;
if (firebaseApp && appCheckSiteKey && import.meta.env.PROD) enableAppCheck(appCheckSiteKey);
if (firebaseApp && import.meta.env.PROD && !appCheckSiteKey) {
  console.error('Firebase App Check is not configured. Set VITE_FIREBASE_APPCHECK_SITE_KEY before production deployment and enforce App Check in the Firebase Console.');
}

export const firebaseReady = Boolean(db);
export const appCheckReady = Boolean(firebaseApp && appCheckSiteKey && import.meta.env.PROD);
