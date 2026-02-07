import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyAwJCbmsB2R4NyTA9WRqZAihlbIcQ4uEaU",
    authDomain: "pitchpal-8b974.firebaseapp.com",
    projectId: "pitchpal-8b974",
    storageBucket: "pitchpal-8b974.firebasestorage.app",
    messagingSenderId: "529324380865",
    appId: "1:529324380865:web:9dc65a8bfa6e33a5683a40",
    measurementId: "G-BSXLSRGEP5"
};

import { getFirestore } from "firebase/firestore";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);

