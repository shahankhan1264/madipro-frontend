import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import ProfileEditor from "../components/common/ProfileEditor";

export default function BuyerProfile() {
  const { user } = useSelector((state) => state.auth);
  return (
    <div className="page">
      <h1 className="mb-1 text-2xl font-bold text-gray-800">My Profile</h1>
      <p className="mb-5 text-sm text-gray-500">Manage your details and delivery address.</p>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[["My Orders", "/orders"], ["Wishlist", "/wishlist"], ["Cart", "/cart"], ["Sell on Madipro", "/become-seller"]].map(([label, to]) => (
          <Link key={to} to={to} className="card p-3 text-center text-sm font-medium text-primary-dark hover:bg-primary-soft sm:p-4">
            {label}
          </Link>
        ))}
      </div>

      <ProfileEditor user={user} showAddress />
    </div>
  );
}