// Product/avatar images are either full URLs (Cloudinary) or "/uploads/..." paths served by the backend.
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const ORIGIN = API.replace(/\/api\/?$/, "");

export const PLACEHOLDER = "/placeholder.svg";

export const assetUrl = (path) => {
  if (!path) return PLACEHOLDER;
  if (/^https?:\/\//.test(path)) return path;
  return `${ORIGIN}${path}`;
};

export const formatPrice = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
