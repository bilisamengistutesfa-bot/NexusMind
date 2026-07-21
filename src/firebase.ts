import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyDbIZI4UXcYqYk2L4FJrcT4NghOqrPxDKI",
  authDomain: "nexusmind-cdffb.firebaseapp.com",
  projectId: "nexusmind-cdffb",
  storageBucket: "nexusmind-cdffb.firebasestorage.app",
  messagingSenderId: "641757946132",
  appId: "1:641757946132:web:2847640cb434308845e201",
  measurementId: "G-P88DM7YRYH"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
const analytics = getAnalytics(app);
