// src/services/firebase.js
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";

// ─────────────── Firebase Config ───────────────
const firebaseConfig = {
  apiKey: "AIzaSyDWm1Lf5gPcdoSVgkxEMHeCnIzEwZBxQi4",
  authDomain: "theauction-6dce8.firebaseapp.com",
  projectId: "theauction-6dce8",
  storageBucket: "theauction-6dce8.appspot.com",
  messagingSenderId: "392825623199",
  appId: "1:392825623199:web:d272001114281e62eec8aa",
};

// ─────────────── Initialize App Safely ───────────────
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// ─────────────── Initialize App Check ───────────────
// ⚠️ Replace with your real reCAPTCHA v3 site key
initializeAppCheck(app, {
  provider: new ReCaptchaV3Provider("6LebsAosAAAAAGG3IqLTqXsHw_0dSRLIUPL3XDSx"),

  isTokenAutoRefreshEnabled: true, // refresh tokens automatically
});

// ─────────────── Firebase Services ───────────────
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// ─────────────── Exports ───────────────
export { app, auth, db, googleProvider, signInWithPopup };
