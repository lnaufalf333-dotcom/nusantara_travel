
/**
 * Firebase Configuration
 * NUSANTARA SASAK TRAVEL AND RENTAL
 */

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js';
import { getStorage } from 'https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js';

// Firebase Web Configuration
export const firebaseConfig = {
  apiKey: 'AIzaSyDbwTrn8gKVq3FlhyCZ4ClwsbYzjknU3uA',
  authDomain: 'nusantara-sasak-travel.firebaseapp.com',
  projectId: 'nusantara-sasak-travel',
  storageBucket: 'nusantara-sasak-travel.firebasestorage.app',
  messagingSenderId: '96234404596',
  appId: '1:96234404596:web:f78420e3730f83d2017ca1',
  measurementId: 'G-Z417V3TGXN'
};

// Check Firebase Configuration
export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.startsWith('YOUR_') &&
    firebaseConfig.projectId &&
    !firebaseConfig.projectId.startsWith('YOUR_')
  );
}

// Initialize Firebase
let app = null;
let auth = null;
let db = null;
let storage = null;

if (isFirebaseConfigured()) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
}

export { app, auth, db, storage };
