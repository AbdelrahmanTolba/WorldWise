import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageNav from "../components/PageNav";
import Button from "../components/Button";
import GoogleMark from "../components/GoogleMark";
import styles from "./Login.module.css";
import "./../index.css";
import { useAuth } from "../contexts/AuthContext";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [localError, setLocalError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { signup, loginWithGoogle, isAuth, error, clearError } = useAuth();

  useEffect(
    function () {
      if (isAuth) navigate("/app", { replace: true });
    },
    [isAuth, navigate]
  );

  useEffect(
    function () {
      clearError();
    },
    [clearError]
  );

  async function handleSubmit(e) {
    e.preventDefault();
    setLocalError("");

    if (password.length < 6) {
      setLocalError("Use a password with at least 6 characters.");
      return;
    }
    if (password !== passwordConfirm) {
      setLocalError("The two passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    await signup(email.trim(), password);
    setIsSubmitting(false);
  }

  async function handleGoogle() {
    setLocalError("");
    setIsSubmitting(true);
    await loginWithGoogle();
    setIsSubmitting(false);
  }

  const message = localError || error;

  return (
    <main className={styles.login}>
      <PageNav />
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.row}>
          <label htmlFor="email">Email address</label>
          <input
            type="email"
            id="email"
            autoComplete="email"
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            required
          />
        </div>

        <div className={styles.row}>
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            autoComplete="new-password"
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            required
          />
        </div>

        <div className={styles.row}>
          <label htmlFor="passwordConfirm">Confirm password</label>
          <input
            type="password"
            id="passwordConfirm"
            autoComplete="new-password"
            onChange={(e) => setPasswordConfirm(e.target.value)}
            value={passwordConfirm}
            required
          />
        </div>

        {message && (
          <p className={styles.error} role="alert">
            {message}
          </p>
        )}

        <div>
          <Button type="primary" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create account"}
          </Button>
        </div>

        <p className={styles.divider}>or</p>

        <button
          type="button"
          className={styles.google}
          onClick={handleGoogle}
          disabled={isSubmitting}
        >
          <GoogleMark />
          <span>Continue with Google</span>
        </button>

        <p className={styles.switch}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
