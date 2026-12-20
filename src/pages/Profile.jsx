import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { roleProfile } from "../components/layout/Navbar";

// /profile -> sends the user to the profile page of their own role
export default function Profile() {
  const { user } = useSelector((state) => state.auth);
  return <Navigate to={roleProfile[user?.role] || "/buyer/profile"} replace />;
}
