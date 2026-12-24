import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import { BrowserRouter, useLocation, useNavigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Header from "./components/layout/Header";
import { roleHome } from "./components/layout/Navbar";
import AppRoutes from "./routes/AppRoutes";
import { toast } from "react-toastify";
import { fetchProfile, sessionExpired } from "./redux/slices/authSlice";
import { fetchWishlist } from "./redux/slices/wishlistSlice";

const Footer = lazy(() => import("./components/layout/Footer"));

// pages where the footer should NOT be shown
const NO_FOOTER_PATHS = ["/login", "/register"];

// An admin / seller who is already logged in and opens the website lands on the Dashboard.
// Decided once per page load, so the "Home" link still works afterwards.
function useOpenOnDashboard() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, authChecked } = useSelector((state) => state.auth);
  const [entryPath] = useState(pathname);
  const decided = useRef(false);

  useEffect(() => {
    if (!authChecked || decided.current) return;
    decided.current = true;
    const role = user?.role;
    if (entryPath === "/" && pathname === "/" && (role === "admin" || role === "seller")) {
      navigate(roleHome[role], { replace: true });
    }
  }, [authChecked, user, entryPath, pathname, navigate]);
}

function Layout() {
  const { pathname } = useLocation();
  const showFooter = !NO_FOOTER_PATHS.includes(pathname);
  useOpenOnDashboard();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />
      <main className="flex-1">
        <AppRoutes />
      </main>
      {showFooter && (
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const store = useStore();
  const role = useSelector((state) => state.auth.user?.role);

  // restore the session from the httpOnly cookie on every page load
  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  // api.js fires this when a protected request comes back 401 (session expired / revoked)
  useEffect(() => {
    const onExpired = () => {
      if (!store.getState().auth.isAuthenticated) return;
      dispatch(sessionExpired());
      toast.info("Your session expired. Please log in again.", { toastId: "session-expired" });
    };
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, [dispatch, store]);

  // buyers get their saved products loaded so hearts show the right state everywhere
  useEffect(() => {
    if (role === "buyer") dispatch(fetchWishlist());
  }, [dispatch, role]);

  return (
    <BrowserRouter>
      <Layout />
      <ToastContainer position="top-right" autoClose={3000} />
    </BrowserRouter>
  );
}