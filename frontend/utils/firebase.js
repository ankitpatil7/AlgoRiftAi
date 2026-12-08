// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider} from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "cortexai-172f9.firebaseapp.com",
  projectId: "cortexai-172f9",
  storageBucket: "cortexai-172f9.firebasestorage.app",
  messagingSenderId: "428104212065",
  appId: "1:428104212065:web:7948e58a8bb47cda0d1420"
};

export const isFirebaseConfigured = () => {
  const key = import.meta.env.VITE_FIREBASE_API_KEY;
  return Boolean(key && key !== "add your firebase api key" && !key.toLowerCase().includes("your") && key.length > 10);
};

// Initialize Firebase safely
let app = null;
let auth = null;
let googleProvider = null;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
} catch (e) {
  console.warn("Firebase initialization warning:", e.message);
}

export { app, auth, googleProvider };