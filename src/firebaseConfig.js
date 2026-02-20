import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

  const firebaseConfig = {
    apiKey: "AIzaSyCyF5ae5knWe0T2oANuQCam6QeVjzTHXq0",
    authDomain: "canteen-d49af.firebaseapp.com",
    projectId: "canteen-d49af",
    storageBucket: "canteen-d49af.firebasestorage.app",
    messagingSenderId: "978980761481",
    appId: "1:978980761481:web:4f9f0d07738f4a133efb58"
  };
const app  = initializeApp(firebaseConfig);
export const auth = getAuth(app);