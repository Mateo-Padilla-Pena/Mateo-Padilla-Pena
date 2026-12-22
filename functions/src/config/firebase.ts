import * as admin from "firebase-admin";

const DEFAULT_STORAGE_BUCKET =
  process.env.STORAGE_BUCKET || "mateo-padilla-pena.firebasestorage.app";

if (!admin.apps.length) {
  admin.initializeApp({
    storageBucket: DEFAULT_STORAGE_BUCKET,
  });
}

export const db = admin.firestore();
export const auth = admin.auth();
export const storage = admin.storage();
export const STORAGE_BUCKET = DEFAULT_STORAGE_BUCKET;
