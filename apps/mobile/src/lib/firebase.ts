import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// ✅ Real Firebase credentials for OfferHub Sri Lanka
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Prevent re-initializing on hot reload
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { collection, query, where, getDocs, setDoc, doc } from "firebase/firestore";

/**
 * Register a new user with unique username and email.
 * Throws if username already exists.
 */
export const registerUser = async (name: string, email: string, password: string) => {
  // Ensure username uniqueness in Firestore
  const usersRef = collection(db, "users");
  const q = query(usersRef, where("name", "==", name));
  const snap = await getDocs(q);
  if (!snap.empty) {
    throw new Error("Username already taken");
  }
  // Create auth user
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const uid = userCredential.user.uid;
  // Store user profile
  await setDoc(doc(db, "users", uid), { name, email, createdAt: new Date().toISOString() });
  return userCredential;
};

/**
 * Sign in an existing user.
 */
export const loginUser = async (email: string, password: string) => {
  return await signInWithEmailAndPassword(auth, email, password);
};

export { app, auth, db, storage };
