import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import styles from "./User.module.css";

function User() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const initial = (user.email || "?").charAt(0);

  async function handleClick() {
    await logout();
    navigate("/");
  }

  return (
    <div className={styles.user}>
      <span className={styles.avatar} aria-hidden="true">
        {initial}
      </span>
      <span className={styles.email}>{user.email}</span>
      <button onClick={handleClick}>Logout</button>
    </div>
  );
}

export default User;
