import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCB-f28TvYOnrEQKvbA9aAOESrluZ8SbHs",
  authDomain: "multiplication-game-10357.firebaseapp.com",
  projectId: "multiplication-game-10357",
  storageBucket: "multiplication-game-10357.firebasestorage.app",
  messagingSenderId: "573427719728",
  appId: "1:573427719728:web:015d5b8a43edddbc6157f5"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);