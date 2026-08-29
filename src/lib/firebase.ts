import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAnalytics } from 'firebase/analytics';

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

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

// Initialize analytics only in browser
let analytics;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

export { app, database, analytics };
export default app;
