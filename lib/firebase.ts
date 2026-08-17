import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from "firebase/firestore";
import {
  connectStorageEmulator,
  getStorage,
  type FirebaseStorage,
} from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const useEmulators = process.env.NEXT_PUBLIC_USE_EMULATORS === "true";

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.appId &&
      firebaseConfig.storageBucket,
  );
}

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;
let firestoreEmulatorConnected = false;
let storageEmulatorConnected = false;

export function getFirebaseApp() {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase chưa được cấu hình. Kiểm tra file .env.local.");
  }
  if (!app) {
    app = getApps()[0] ?? initializeApp(firebaseConfig);
  }
  return app;
}

export function getDb() {
  if (!db) {
    db = getFirestore(getFirebaseApp());
    if (useEmulators && typeof window !== "undefined" && !firestoreEmulatorConnected) {
      try {
        connectFirestoreEmulator(db, "127.0.0.1", 8080);
      } catch {
        // Already connected during Fast Refresh.
      }
      firestoreEmulatorConnected = true;
    }
  }
  return db;
}

export function getFirebaseStorage() {
  if (!storage) {
    storage = getStorage(getFirebaseApp());
    if (useEmulators && typeof window !== "undefined" && !storageEmulatorConnected) {
      try {
        connectStorageEmulator(storage, "127.0.0.1", 9199);
      } catch {
        // Already connected during Fast Refresh.
      }
      storageEmulatorConnected = true;
    }
  }
  return storage;
}
