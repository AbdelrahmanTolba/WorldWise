import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getAuth, connectAuthEmulator } from "firebase/auth";

// Your web app's Firebase configuration.
// These keys are public by design: they identify the project, they do not grant
// access. Everything is enforced by Firebase Auth and the Firestore rules in
// firestore.rules.
const firebaseConfig = {
  apiKey: "AIzaSyCaqz5vetws890CJT285yQGsLcMfK-plR4",
  authDomain: "worldwise-1cea4.firebaseapp.com",
  projectId: "worldwise-1cea4",
  storageBucket: "worldwise-1cea4.appspot.com",
  messagingSenderId: "272081217930",
  appId: "1:272081217930:web:fa0157f78930fa77cc0073",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Local development against the Firebase Emulator Suite.
// Start it with `npx firebase emulators:start --only auth,firestore`, then run
// `VITE_USE_EMULATORS=true npm run dev`. Never active in a production build.
const useEmulators =
  import.meta.env.DEV && import.meta.env.VITE_USE_EMULATORS === "true";

if (useEmulators && !window.__WORLDWISE_EMULATORS_CONNECTED__) {
  window.__WORLDWISE_EMULATORS_CONNECTED__ = true;
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}

export { app, auth, db };
