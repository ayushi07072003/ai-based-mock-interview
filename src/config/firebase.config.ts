

import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: "AIzaSyBixQszVgEeBvcC6y9bIYoRVvOgq_qmN0o",
  authDomain: "gen-lang-client-0534725440.firebaseapp.com",
  projectId: "gen-lang-client-0534725440",
  storageBucket: "gen-lang-client-0534725440.firebasestorage.app",
  messagingSenderId: "803724009361",
  appId: "1:803724009361:web:2baadca789aa23e74f4430",
  measurementId: "G-968MB5LP3G"
};
// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Firebase services
export const db = getFirestore(app)
export const auth = getAuth(app)

export default app
