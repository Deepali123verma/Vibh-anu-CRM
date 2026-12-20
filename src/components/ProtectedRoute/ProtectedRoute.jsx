import { Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";

export function ProtectedRoute({ children, allowedDepartments }) {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (
    allowedDepartments &&
    allowedDepartments.length > 0 &&
    !allowedDepartments.includes(user.department.toLowerCase()) &&
    user.department.toLowerCase() !== "admin"
  ) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
