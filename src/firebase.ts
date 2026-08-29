import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDbIZI4UXcYqYk2L4FJrcT4NghOqrPxDKI",
  authDomain: "nexusmind-cdffb.firebaseapp.com",
  databaseURL: "https://nexusmind-cdffb-default-rtdb.firebaseio.com",
  projectId: "nexusmind-cdffb",
  storageBucket: "nexusmind-cdffb.firebasestorage.app",
  messagingSenderId: "641757946132",
  appId: "1:641757946132:web:2847640cb434308845e201",
  measurementId: "G-P88DM7YRYH"
};

const existingApps = getApps();
const app = existingApps.length > 0 ? existingApps[0] : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);
