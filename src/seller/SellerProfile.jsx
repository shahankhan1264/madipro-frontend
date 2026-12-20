import { useSelector } from "react-redux";
import ProfileEditor from "../components/common/ProfileEditor";
import DashboardNav, { sellerLinks } from "../components/dashboard/DashboardNav";

export default function SellerProfile() {
  const { user } = useSelector((state) => state.auth);
  return (
    <div className="page">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Seller Panel</h1>
      <DashboardNav items={sellerLinks} />
      <ProfileEditor user={user} showStore showAddress />
    </div>
  );
}
