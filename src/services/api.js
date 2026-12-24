import axios from "axios";

// withCredentials: true is important - our backend sends JWT as an httpOnly cookie,
// so the browser needs to send that cookie back on every request.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
  timeout: 90000, // Render free servers need up to ~60s to wake up after being idle
  headers: {
    "Content-Type": "application/json",
  },
});

// ---- Central error handling -------------------------------------------------
// Pages already show `err.response?.data?.message` in a toast. For failures where the server
// sent NO message (offline, timeout, crashed server, HTML error page) we fill one in here,
// so every existing catch block shows a helpful text without any page changes.
const fallbackMessage = (err) => {
  if (err.code === "ECONNABORTED" || err.code === "ETIMEDOUT") return "The server took too long to respond. Please try again.";
  if (!err.response) {
    return typeof navigator !== "undefined" && navigator.onLine === false
      ? "You are offline. Check your internet connection."
      : "Cannot reach the server. Please try again in a moment.";
  }
  const status = err.response.status;
  if (status >= 500) return "Something went wrong on our side. Please try again later.";
  if (status === 429) return "Too many requests. Please wait a moment and try again.";
  return null;
};

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (axios.isCancel?.(err)) return Promise.reject(err); // aborted on purpose, say nothing

    // 1) make sure there is always a readable message
    const hasMessage = typeof err.response?.data?.message === "string";
    if (!hasMessage) {
      const message = fallbackMessage(err);
      if (message) {
        err.response = err.response || { status: 0 };
        err.response.data = { ...(typeof err.response.data === "object" ? err.response.data : {}), success: false, message };
      }
    }

    // 2) session expired while using the app (login / profile checks are excluded: 401 is normal there)
    const url = err.config?.url || "";
    if (err.response?.status === 401 && !url.startsWith("/auth/")) {
      window.dispatchEvent(new CustomEvent("auth:expired"));
    }

    return Promise.reject(err);
  }
);
// Wishlist (buyers only)
export const getWishlistApi = () => api.get("/wishlist");
export const addWishlistApi = (productId) => api.post(`/wishlist/${productId}`);
export const removeWishlistApi = (productId) => api.delete(`/wishlist/${productId}`);

// Auth endpoints
export const registerUser = (data) => api.post("/auth/register", data);
export const loginUser = (data) => api.post("/auth/login", data);
export const logoutUser = () => api.post("/auth/logout");
export const getMe = () => api.get("/auth/me");
export const updateProfileApi = (formData) =>
  api.put("/auth/profile", formData, { headers: { "Content-Type": "multipart/form-data" } });
export const changePasswordApi = (data) => api.put("/auth/password", data);
export const googleLoginApi = (credential) => api.post("/auth/google", { credential });
export const forgotPasswordApi = (email) => api.post("/auth/forgot-password", { email });
export const resetPasswordApi = (token, password) => api.post(`/auth/reset-password/${token}`, { password });
export const verifyEmailApi = (token) => api.post(`/auth/verify-email/${token}`);
export const resendVerificationApi = (email) => api.post("/auth/resend-verification", { email });

// Product endpoints
export const getProducts = (params) => api.get("/products", { params });
export const getProductById = (id) => api.get(`/products/${id}`);

// Category endpoints
export const getCategories = () => api.get("/categories");
export const createCategoryApi = (data) => api.post("/categories", data);
export const deleteCategoryApi = (id) => api.delete(`/categories/${id}`);

// Seller endpoints (products are sent as multipart/form-data because of image upload)
const multipart = { headers: { "Content-Type": "multipart/form-data" } };
export const getMyProducts = () => api.get("/products/mine");
export const createProductApi = (formData) => api.post("/products", formData, multipart);
export const updateProductApi = (id, formData) => api.put(`/products/${id}`, formData, multipart);
export const deleteProductApi = (id) => api.delete(`/products/${id}`);
export const getSellerStats = () => api.get("/seller/stats");

// AI product scan (image in, product details + matching store products out)
export const scanProductApi = (formData) => api.post("/scan", formData, { ...multipart, timeout: 90000 });
export const applySellerApi = (formData) => api.post("/seller-applications", formData, multipart);
export const getMySellerApplicationsApi = () => api.get("/seller-applications/mine");
export const getSellerApplicationsApi = (params) => api.get("/seller-applications", { params });
export const reviewSellerApplicationApi = (id, status, remark) => api.patch(`/seller-applications/${id}/review`, { status, remark });

// Admin endpoints
export const getAdminStats = () => api.get("/admin/stats");
export const getAdminUsers = (params) => api.get("/admin/users", { params });
export const createSellerApi = (data) => api.post("/admin/sellers", data);
export const setUserBan = (id, banned, reason) => api.patch(`/admin/users/${id}/ban`, { banned, reason });
export const deleteUserApi = (id) => api.delete(`/admin/users/${id}`);
export const getAdminDashboardApi = () => api.get("/admin/dashboard");
export const getAdminProductsApi = (params) => api.get("/admin/products", { params });

// Add cart/wishlist/order calls here the same way once those backend modules get built.
// Contact
export const sendContactApi = (data) => api.post("/contact", data);
export const getMessagesApi = (params) => api.get("/contact", { params });
export const setMessageReadApi = (id, isRead) => api.patch(`/contact/${id}/read`, { isRead });
export const deleteMessageApi = (id) => api.delete(`/contact/${id}`);
export const replyMessageApi = (id, message) => api.post(`/contact/${id}/reply`, { message });
// Orders & payments
export const createOrderApi = (data) => api.post("/orders", data);
export const verifyPaymentApi = (data) => api.post("/orders/verify", data);
export const getMyOrdersApi = () => api.get("/orders/mine");
export const getOrderApi = (id) => api.get(`/orders/${id}`);
export const cancelOrderApi = (id) => api.post(`/orders/${id}/cancel`);
export const getAdminOrdersApi = (params) => api.get("/admin/orders", { params });
export const updateOrderStatusApi = (id, status) => api.patch(`/orders/${id}/status`, { status });
export const getSellerOrdersApi = (params) => api.get("/seller/orders", { params });
export const getSellerDashboardApi = () => api.get("/seller/dashboard");


// Reviews
export const getReviewsApi = (productId) => api.get(`/reviews/product/${productId}`);
export const saveReviewApi = (productId, data) => api.post(`/reviews/product/${productId}`, data);
export const deleteReviewApi = (id) => api.delete(`/reviews/${id}`);

// Chat: buyer <-> seller (about a product or an order), admin <-> anyone
export const getConversationsApi = () => api.get("/messages/conversations");
export const getConversationApi = (id) => api.get(`/messages/conversations/${id}`);
export const sendChatMessageApi = (id, text) => api.post(`/messages/conversations/${id}/messages`, { text });
export const startConversationApi = (data) => api.post("/messages/start", data);
export const deleteChatMessageApi = (convId, msgId) => api.delete(`/messages/conversations/${convId}/messages/${msgId}`);
export const deleteConversationApi = (id) => api.delete(`/messages/conversations/${id}`);
export const getChatUnreadApi = () => api.get("/messages/unread-count");
// both navbar numbers (bell + messages) in one small request
export const getLiveCountsApi = (fresh = false) =>
  api.get("/live/counts", { params: fresh ? { fresh: 1 } : {}, timeout: 15000 });

export const getNotificationsApi = () => api.get("/notifications");
export const getUnreadCountApi = () => api.get("/notifications/unread-count");
export const markNotificationReadApi = (id) => api.patch(`/notifications/${id}/read`);
export const markAllNotificationsReadApi = () => api.patch("/notifications/read-all");
export const deleteNotificationApi = (id) => api.delete(`/notifications/${id}`);

export default api;