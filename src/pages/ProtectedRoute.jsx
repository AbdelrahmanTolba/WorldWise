import { useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import SpinnerFullPage from "../components/SpinnerFullPage";

export default function ProtectedRoute({ children }) {
  const { isAuth, isInitializing } = useAuth();
  const navigate = useNavigate();

  useEffect(
    function () {
      if (!isInitializing && !isAuth) navigate("/login", { replace: true });
    },
    [isAuth, isInitializing, navigate]
  );

  if (isInitializing) return <SpinnerFullPage />;

  return isAuth ? children : null;
}
