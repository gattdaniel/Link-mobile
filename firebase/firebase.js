// firebase.js
import { initializeApp } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Configuration Firebase
const firebaseConfig = {
  apiKey: "AIzaSyADMQ_yJhB0A1b2sNEIhcn7YJhr7gZhu2E",
  authDomain: "lynk-d2fb7.firebaseapp.com",
  projectId: "lynk-d2fb7",
  storageBucket: "lynk-d2fb7.appspot.com",
  messagingSenderId: "799981742408",
  appId: "1:799981742408:web:bbf2dc39482d7536632b7d",
};

// Initialisation Firebase
const app = initializeApp(firebaseConfig);

// 🔥 Firestore compatible React Native / Expo
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});

// Auth React Native avec persistance
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
