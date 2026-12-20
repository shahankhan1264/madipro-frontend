import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../redux/slices/authSlice";
import SearchBar from "../common/SearchBar";
import NotificationBell from "./NotificationBell";
import MessagesLink from "./MessagesLink";

const linkClass = ({ isActive }) =>
  `block rounded-md px-3 py-2 text-sm font-medium md:py-1.5 ${
    isActive ? "bg-primary-light text-primary-dark" : "text-gray-700 hover:bg-primary-soft hover:text-primary-dark"
  }`;

// Where each role's dashboard / profile lives
export const roleHome = { admin: "/admin", seller: "/seller", buyer: "/" };
export const roleProfile = { admin: "/admin/profile", seller: "/seller/profile", buyer: "/buyer/profile" };

export default function Navbar({ open, onNavigate, onSearch }) {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const role = user?.role;

  const handleLogout = async () => {
    await dispatch(logout());
    onNavigate?.();
    navigate("/login");
  };

  const L = ({ to, children, end }) => (
    <NavLink to={to} end={end} className={linkClass} onClick={onNavigate}>
      {children}
    </NavLink>
  );

  return (
    // collapsed on phones until the hamburger is tapped; always visible from md up
    <nav className={`${open ? "block" : "hidden"} border-t border-sky-50 bg-white md:block`}>
      <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 md:flex-row md:items-center md:gap-2 md:px-6 md:py-2">
        <div className="mb-2 md:hidden">
          <SearchBar onSearch={onSearch} />
        </div>

        <L to="/" end>Home</L>
        <L to="/products">Products</L>
        {(!role || role === "buyer") && <L to="/scan-product">Scan Product</L>}
        <L to="/about">About</L>
        <L to="/contact">Contact</L>

        {role === "admin" && <L to="/admin">Controls</L>}
        {role === "seller" && <L to="/seller">Controls</L>}

        <div className="mt-2 flex flex-col gap-1 border-t border-sky-50 pt-2 md:ml-auto md:mt-0 md:flex-row md:items-center md:border-0 md:pt-0">
          {(!role || role === "buyer") && (
            <>
              <L to="/wishlist">Wishlist</L>
              <L to="/cart">Cart</L>
            </>
          )}
          {isAuthenticated ? (
            <>
              <MessagesLink className={linkClass} onClick={onNavigate} />
              <NotificationBell />
              <L to={roleProfile[role] || "/buyer/profile"}>
                Hi, {user?.name?.split(" ")[0] || "Profile"}
                <span className="ml-2 rounded-full bg-primary-light px-2 py-0.5 text-[10px] font-semibold uppercase text-primary-dark">
                  {role}
                </span>
              </L>
              <button
                onClick={handleLogout}
                className="rounded-md px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 md:py-1.5"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <L to="/login">Login</L>
              <NavLink
                to="/register"
                onClick={onNavigate}
                className="rounded-md bg-primary px-4 py-2 text-center text-sm font-medium text-white hover:bg-primary-dark md:py-1.5"
              >
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}