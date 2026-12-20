import { useSelector } from "react-redux";
import ProfileEditor from "../components/common/ProfileEditor";
import DashboardNav, { adminLinks } from "../components/dashboard/DashboardNav";

export default function AdminProfile() {
  const { user } = useSelector((state) => state.auth);
  return (
    <div className="page">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Admin Panel</h1>
      <DashboardNav items={adminLinks} />
      <ProfileEditor user={user} />
    </div>
  );
}
