// saveplate-frontend/src/api/api.js
import axios from "axios";

// ----------------------------------------------------
// 1. Base Axios Instance
// ----------------------------------------------------

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// ----------------------------------------------------
// 2. Interceptor for Token Authentication
// ----------------------------------------------------

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      config.headers["Authorization"] = `Token ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ----------------------------------------------------
// 3. AUTHENTICATION ENDPOINTS
// ----------------------------------------------------

export const authService = {
  register: (userData) => api.post("auth/register/", userData),
  login: (username, password) => api.post("auth/login/", { username, password }),
  logout: () => api.post("auth/logout/"),
  getUserDetails: () => api.get("auth/me/"),
  updateProfile: (profileData) => api.put("auth/update-profile/", profileData),
};

// ----------------------------------------------------
// 4. FOOD ITEM ENDPOINTS (Matches FoodItemViewSet)
// ----------------------------------------------------

export const foodService = {
  list: () => api.get("food-items/"),
  detail: (id) => api.get(`food-items/${id}/`),
  create: (data) =>
    api.post("food-items/", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  update: (id, data) => api.put(`food-items/${id}/`, data),

  remove: (id) => api.delete(`food-items/${id}/`),
};

// ----------------------------------------------------
// 5. CLAIM ENDPOINTS (Matches ClaimViewSet)
// ----------------------------------------------------

export const claimService = {
  // Get all claims for current user
  list: () => api.get("claims/"),

  // Create a claim for a food item
  create: (food_item_id) => api.post("claims/", { food_item_id }),

  // Get specific claim details
  detail: (id) => api.get(`claims/${id}/`),

  // Custom actions from ClaimViewSet
  confirmClaim: (id) => api.post(`claims/${id}/confirm_claim/`),
  confirmPickup: (id, receipt_code) =>
    api.post(`claims/${id}/confirm-pickup/`, { receipt_code }),
  cancelClaim: (id) => api.post(`claims/${id}/cancel_claim/`),

  // 🔹 New endpoint: Fetch full food item details for this claim
  getFoodDetails: (id) => api.get(`claims/${id}/food-details/`),
};

// ----------------------------------------------------
// 6. ADMIN ENDPOINTS (Matches AdminUserApprovalViewSet)
// ----------------------------------------------------

export const adminService = {
  getPendingUsers: () => api.get("admin/pending-users/"),
  approveUser: (userId) => api.post(`admin/${userId}/approve/`),
  rejectUser: (userId) => api.post(`admin/${userId}/reject/`),

  getAllUsers: () => api.get("admin/users/"),
  getUserDetail: (userId) => api.get(`admin/${userId}/user-detail/`),
  updateUser: (userId, data) => api.put(`admin/${userId}/update-user/`, data),
  editUserPassword: (userId, password) =>
    api.post(`admin/${userId}/edit-password/`, { password }),

  getAllFoodItems: () => api.get("admin/fooditems/"),
};

export default api;
