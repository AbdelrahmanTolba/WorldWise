import styles from "./ErrorMessage.module.css";
import { useCities } from "../contexts/CitiesContext";

function ErrorMessage() {
  const { error, clearError } = useCities();

  if (!error) return null;

  return (
    <div className={styles.error} role="alert">
      <span>{error}</span>
      <button type="button" onClick={clearError} aria-label="Dismiss error">
        &times;
      </button>
    </div>
  );
}

export default ErrorMessage;
