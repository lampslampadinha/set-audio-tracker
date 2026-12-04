import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Firebase web app config (these values identify your project; they are not passwords).
const firebaseConfig = {
  apiKey: "AIzaSyAZRqjYULO0OeFOxyx7mfEpjUwmq0OrWdI",
  authDomain: "set-audio-tracker-by-lamps.firebaseapp.com",
  projectId: "set-audio-tracker-by-lamps",
  storageBucket: "set-audio-tracker-by-lamps.firebasestorage.app",
  messagingSenderId: "729291939529",
  appId: "1:729291939529:web:f29fb04dfcca817f40f718",
};

export const db = getFirestore(initializeApp(firebaseConfig));
