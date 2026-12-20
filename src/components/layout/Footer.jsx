import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import Logo from "../common/Logo";
import { roleProfile } from "./Navbar";

const col = "mb-3 text-xs font-semibold uppercase tracking-wide text-gray-800 sm:text-sm";
// py-1 + inline-block = bigger tap area on phones
const link = "inline-block py-1 text-gray-600 hover:text-primary-dark";

export default function Footer() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const role = user?.role;

  return (
    <footer className="mt-12 border-t border-sky-100 bg-primary-soft text-sm text-gray-600">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-8 sm:grid-cols-3 sm:gap-8 sm:px-6 sm:py-10">
        {/* brand: full width on phones */}
        <div className="col-span-2 sm:col-span-1">
          <Logo />
          <p className="mt-3 max-w-sm">
            Your health, our priority. Genuine medicines and healthcare products from verified sellers,
            delivered to your door.
          </p>
        </div>

        {/* links */}
        <div>
          <h4 className={col}>{isAuthenticated ? "My Account" : "Company"}</h4>
          <ul>
            <li><Link to="/products" className={link}>All Products</Link></li>
            <li><Link to="/categories" className={link}>Categories</Link></li>
            <li><Link to="/about" className={link}>About Us</Link></li>
            <li><Link to="/contact" className={link}>Contact</Link></li>

            {isAuthenticated ? (
              <>
                <li><Link to={roleProfile[role] || "/buyer/profile"} className={link}>My Profile</Link></li>
                {role === "admin" && <li><Link to="/admin" className={link}>Admin Panel</Link></li>}
                {role === "seller" && <li><Link to="/seller" className={link}>Seller Panel</Link></li>}
                {role === "buyer" && <li><Link to="/orders" className={link}>My Orders</Link></li>}
              </>
            ) : (
              <>
                <li><Link to="/login" className={link}>Login</Link></li>
                <li><Link to="/register" className={link}>Create Account</Link></li>
              </>
            )}
          </ul>
        </div>

        {/* contact */}
        <div className="min-w-0">
          <h4 className={col}>Get in touch</h4>
          <ul className="space-y-1">
            <li className="break-words">support@madipro.com</li>
            <li>Mon – Sat, 9:00 AM – 9:00 PM</li>
          </ul>
        </div>

        {/* notice: full width on phones */}
        <p className="col-span-2 rounded-lg bg-white p-3 text-xs text-gray-500 shadow-sm sm:col-span-3">
          Please check with your doctor or pharmacist before using any medicine.
        </p>
      </div>

      <div className="border-t border-sky-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-1 px-4 py-4 text-center text-xs text-gray-400 sm:flex-row sm:px-6 sm:text-left">
          <p>© {new Date().getFullYear()} Madipro Medical Store. All rights reserved.</p>
          <p>Your Health · Our Priority</p>
        </div>
      </div>
    </footer>
  );
}