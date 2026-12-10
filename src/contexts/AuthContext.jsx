import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from "firebase/auth";
import { auth } from "../../firebase/firebase";

const AuthContext = createContext();

const googleProvider = new GoogleAuthProvider();

const AUTH_ERRORS = {
  "auth/invalid-email": "That email address does not look right.",
  "auth/missing-email": "Enter your email address.",
  "auth/missing-password": "Enter your password.",
  "auth/user-not-found": "No account found with that email.",
  "auth/wrong-password": "Incorrect password.",
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/invalid-login-credentials": "Email or password is incorrect.",
  "auth/email-already-in-use": "An account with that email already exists. Try signing in.",
  "auth/weak-password": "Use a password with at least 6 characters.",
  "auth/too-many-requests": "Too many attempts. Wait a minute and try again.",
  "auth/network-request-failed": "Network error. Check your connection.",
  "auth/operation-not-allowed":
    "That sign-in method is not enabled for this Firebase project yet.",
  "auth/popup-closed-by-user": "Google sign-in was closed before it finished.",
  "auth/cancelled-popup-request": "Google sign-in was cancelled.",
  "auth/popup-blocked":
    "Your browser blocked the Google sign-in window. Allow pop-ups and try again.",
  "auth/unauthorized-domain":
    "Google sign-in is not allowed on this domain yet. Add it under Authentication, Settings, Authorized domains.",
  "auth/web-storage-unsupported":
    "Your browser is blocking the storage sign-in needs. Allow cookies for this site and try again.",
  "auth/account-exists-with-different-credential":
    "An account with that email already exists with a different sign-in method.",
};

// Codes that mean a pop-up window could not be opened at all. These are the
// only ones worth retrying as a full-page redirect.
const POPUP_UNAVAILABLE_CODES = [
  "auth/popup-blocked",
  "auth/operation-not-supported-in-this-environment",
];

function authErrorMessage(err) {
  return AUTH_ERRORS[err?.code] ?? "Something went wrong. Please try again.";
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [error, setError] = useState("");

  useEffect(function () {
    // Completes a Google sign-in that came back from the redirect flow.
    getRedirectResult(auth).catch(function (err) {
      setError(authErrorMessage(err));
    });

    const unsubscribe = onAuthStateChanged(auth, function (firebaseUser) {
      setUser(firebaseUser);
      setIsInitializing(false);
    });
    return unsubscribe;
  }, []);

  const clearError = useCallback(function clearError() {
    setError("");
  }, []);

  const login = useCallback(async function login(email, password) {
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return true;
    } catch (err) {
      setError(authErrorMessage(err));
      return false;
    }
  }, []);

  const signup = useCallback(async function signup(email, password) {
    setError("");
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      return true;
    } catch (err) {
      setError(authErrorMessage(err));
      return false;
    }
  }, []);

  const loginWithGoogle = useCallback(async function loginWithGoogle() {
    setError("");
    try {
      await signInWithPopup(auth, googleProvider);
      return true;
    } catch (err) {
      if (!POPUP_UNAVAILABLE_CODES.includes(err?.code)) {
        setError(authErrorMessage(err));
        return false;
      }

      // The pop-up could not open. The redirect flow finishes the same sign-in
      // without one, so the user does not have to change browser settings.
      try {
        await signInWithRedirect(auth, googleProvider);
        return true;
      } catch (redirectErr) {
        setError(
          POPUP_UNAVAILABLE_CODES.includes(redirectErr?.code)
            ? "Google sign-in could not start in this browser. Use email and password instead."
            : authErrorMessage(redirectErr)
        );
        return false;
      }
    }
  }, []);

  const logout = useCallback(async function logout() {
    setError("");
    try {
      await signOut(auth);
    } catch {
      setError("Could not sign out. Please try again.");
    }
  }, []);

  const value = useMemo(
    function () {
      return {
        user,
        isAuth: Boolean(user),
        isInitializing,
        error,
        clearError,
        login,
        signup,
        loginWithGoogle,
        logout,
      };
    },
    [user, isInitializing, error, clearError, login, signup, loginWithGoogle, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined)
    throw new Error("AuthContext was used outside the AuthProvider");
  return context;
}

export { AuthProvider, useAuth };
