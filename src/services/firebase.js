// src/services/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  // REPLACE WITH YOUR CONFIG
  apiKey: "AIzaSyCPOl9ZSGKzvm1FMSKLxKMhqoOSM3WwKAE",
  authDomain: "skyward-bdbd4.firebaseapp.com",
  projectId: "skyward-bdbd4",
  storageBucket: "skyward-bdbd4.firebasestorage.app",
  messagingSenderId: "14836253567",
  appId: "1:14836253567:web:269bd5d972c0fc5eab504a",
  measurementId: "G-N5F0VHM2RX"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);