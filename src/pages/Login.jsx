import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageNav from "../components/PageNav";
import Button from "../components/Button";
import GoogleMark from "../components/GoogleMark";
import styles from "./Login.module.css";
import "./../index.css";
import { useAuth } from "../contexts/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login, loginWithGoogle, isAuth, error, clearError } = useAuth();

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
    if (!email || !password) return;
    setIsSubmitting(true);
    await login(email.trim(), password);
    setIsSubmitting(false);
  }

  async function handleGoogle() {
    setIsSubmitting(true);
    await loginWithGoogle();
    setIsSubmitting(false);
  }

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
            autoComplete="current-password"
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            required
          />
        </div>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <div>
          <Button type="primary" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Login"}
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
          No account yet? <Link to="/register">Create one</Link>
        </p>
      </form>
    </main>
  );
}
