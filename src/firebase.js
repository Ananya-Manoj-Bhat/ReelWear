
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBuIHdYcUyhJ0ITjUS3y2TWe39G4rI7nV4",
  authDomain: "reelwear-f6416.firebaseapp.com",
  projectId: "reelwear-f6416",
  storageBucket: "reelwear-f6416.firebasestorage.app",
  messagingSenderId: "936321587001",
  appId: "1:936321587001:web:ae02d6f6fced852be47ae8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Authentication
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);
