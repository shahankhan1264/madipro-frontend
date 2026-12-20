import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import Loader from "../components/common/Loader";
import { roleHome } from "../components/layout/Navbar";

// roles: which roles may open this route, e.g. roles={["admin"]}. Omit = any logged-in user.
// `adminOnly` is kept so older code keeps working.
export default function ProtectedRoute({ children, roles, adminOnly = false }) {
  const location = useLocation();
  const { user, isAuthenticated, authChecked } = useSelector((state) => state.auth);

  if (!authChecked) return <Loader size="lg" />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  const allowed = adminOnly ? ["admin"] : roles;
  if (allowed && !allowed.includes(user?.role)) {
    return <Navigate to={roleHome[user?.role] || "/"} replace />;
  }

  return children;
}
