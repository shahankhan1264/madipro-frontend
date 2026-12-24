import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Loader from "../components/common/Loader";
import ProtectedRoute from "./ProtectedRoute";

// Each page is downloaded only when the user opens it
const Home = lazy(() => import("../pages/Home"));
const Products = lazy(() => import("../pages/Products"));
const ProductDetailsPage = lazy(() => import("../pages/ProductDetails"));
const Cart = lazy(() => import("../pages/Cart"));
const Wishlist = lazy(() => import("../pages/Wishlist"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const Profile = lazy(() => import("../pages/Profile"));
const BuyerProfile = lazy(() => import("../pages/BuyerProfile"));
const Orders = lazy(() => import("../pages/Orders"));
const ScanProduct = lazy(() => import("../pages/ScanProduct"));
const About = lazy(() => import("../pages/About"));
const Contact = lazy(() => import("../pages/Contact"));
const ForgotPassword = lazy(() => import("../pages/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/ResetPassword"));

const AdminDashboard = lazy(() => import("../admin/AdminDashboard"));
const AdminProfile = lazy(() => import("../admin/AdminProfile"));
const ManageProducts = lazy(() => import("../admin/ManageProducts"));
const ManageCategories = lazy(() => import("../admin/ManageCategories"));
const ManageOrders = lazy(() => import("../admin/ManageOrders"));
const ManageUsers = lazy(() => import("../admin/ManageUsers"));

const SellerDashboard = lazy(() => import("../seller/SellerDashboard"));
const SellerProducts = lazy(() => import("../seller/SellerProducts"));
const ProductForm = lazy(() => import("../seller/ProductForm"));
const SellerProfile = lazy(() => import("../seller/SellerProfile"));
const SellerOrders = lazy(() => import("../seller/SellerOrders"));
const BecomeSeller = lazy(() => import("../pages/BecomeSeller"));
const ManageSellerApplications = lazy(() => import("../admin/ManageSellerApplications"));
const ManageMessages = lazy(() => import("../admin/ManageMessages"));
const Messages = lazy(() => import("../pages/Messages"));
const Checkout = lazy(() => import("../pages/Checkout"));
const VerifyEmail = lazy(() => import("../pages/VerifyEmail"));

const admin = ["admin"];
const seller = ["seller"];
const buyer = ["buyer"];

export default function AppRoutes() {
  return (
    <Suspense fallback={<Loader size="lg" />}>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetailsPage />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/checkout" element={<ProtectedRoute roles={buyer}><Checkout /></ProtectedRoute>} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />


        {/* /profile sends each person to the profile page of their own role */}
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

        {/* Chat: any logged-in role (the server only shows each person their own chats) */}
        <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />

        {/* Buyer routes */}
        <Route path="/scan-product" element={<ProtectedRoute roles={buyer}><ScanProduct /></ProtectedRoute>} />
        <Route path="/buyer/profile" element={<ProtectedRoute roles={buyer}><BuyerProfile /></ProtectedRoute>} />
        <Route path="/become-seller" element={<ProtectedRoute roles={buyer}><BecomeSeller /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute roles={buyer}><Orders /></ProtectedRoute>} />
        <Route path="/wishlist" element={<ProtectedRoute roles={buyer}><Wishlist /></ProtectedRoute>} />

        {/* Seller routes */}
        <Route path="/seller" element={<ProtectedRoute roles={seller}><SellerDashboard /></ProtectedRoute>} />
        <Route path="/seller/orders" element={<ProtectedRoute roles={seller}><SellerOrders /></ProtectedRoute>} />
        <Route path="/seller/products" element={<ProtectedRoute roles={seller}><SellerProducts /></ProtectedRoute>} />
        <Route path="/seller/products/new" element={<ProtectedRoute roles={seller}><ProductForm /></ProtectedRoute>} />
        <Route path="/seller/products/:id/edit" element={<ProtectedRoute roles={seller}><ProductForm /></ProtectedRoute>} />
        <Route path="/seller/profile" element={<ProtectedRoute roles={seller}><SellerProfile /></ProtectedRoute>} />


        {/* Admin routes */}
        <Route path="/admin" element={<ProtectedRoute roles={admin}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={admin}><ManageUsers /></ProtectedRoute>} />
        <Route path="/admin/products" element={<ProtectedRoute roles={admin}><ManageProducts /></ProtectedRoute>} />
        <Route path="/admin/categories" element={<ProtectedRoute roles={admin}><ManageCategories /></ProtectedRoute>} />
        <Route path="/admin/orders" element={<ProtectedRoute roles={admin}><ManageOrders /></ProtectedRoute>} />
        <Route path="/admin/seller-applications" element={<ProtectedRoute roles={admin}><ManageSellerApplications /></ProtectedRoute>} />
        <Route path="/admin/profile" element={<ProtectedRoute roles={admin}><AdminProfile /></ProtectedRoute>} />
        <Route path="/admin/messages" element={<ProtectedRoute roles={admin}><ManageMessages /></ProtectedRoute>} />

        {/* 404 */}
        <Route path="*" element={<p className="page text-center text-gray-500">Page not found</p>} />
      </Routes>
    </Suspense>
  );
}