import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";
import { getStripePayments } from "@stripe/firestore-stripe-payments";

const firebaseConfig = {
  apiKey: "AIzaSyCWRX769liZujlAV5I0nWAm-d9Wx9_58pI",
  authDomain: "mirrornet-efa83.firebaseapp.com",
  projectId: "mirrornet-efa83",
  storageBucket: "mirrornet-efa83.firebasestorage.app",
  messagingSenderId: "518352893287",
  appId: "1:518352893287:web:99cf958caeea8b27b8ebc2",
  measurementId: "G-BXTQPDZHMH"
};

// Initialize Firebase
let app;
if (typeof window !== 'undefined' && !getApps().length) {
  app = initializeApp(firebaseConfig);
} else if (getApps().length) {
  app = getApp();
}

// Initialize services
const auth = typeof window !== 'undefined' ? getAuth(app) : null;
const db = typeof window !== 'undefined' ? getFirestore(app) : null;
const storage = typeof window !== 'undefined' ? getStorage(app) : null;
let analytics = null;

if (typeof window !== 'undefined' && app) {
  analytics = getAnalytics(app);
}

const payments = typeof window !== 'undefined' && app ? getStripePayments(app, {
  productsCollection: "products",
  customersCollection: "users",
}) : null;

export { app, auth, db, storage, analytics, payments };