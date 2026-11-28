import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
// Import the functions you need from the SDKs you need
import {
  initializeApp,
  type FirebaseApp,
  type FirebaseOptions,
} from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig: FirebaseOptions = {
  apiKey: "AIzaSyCVTu13rPD4RcFGgrGvyuNSEJ5F7p5iWp8",
  authDomain: "lsmmern.firebaseapp.com",
  projectId: "lsmmern",
  storageBucket: "lsmmern.firebasestorage.app",
  messagingSenderId: "498883273820",
  appId: "1:498883273820:web:e076e0615a770832f2b299",
};

// Initialize Firebase
const app: FirebaseApp = initializeApp(firebaseConfig);
const auth: Auth = getAuth(app);
const provider: GoogleAuthProvider = new GoogleAuthProvider();
export { auth, provider };
