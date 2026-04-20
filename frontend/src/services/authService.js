import api from "../api/client";

export const registerUser = (payload) => api.post("/auth/register", payload);
export const loginUser = (payload) => api.post("/auth/login", payload);
export const logoutUser = (refreshToken) => api.post("/auth/logout", { refreshToken });
export const fetchMe = () => api.get("/auth/me");
export const updateProfile = (payload) => api.put("/auth/profile", payload);
export const fetchMyReviews = () => api.get("/auth/my-reviews");
export const deleteMyReview = (reviewId) =>
  api.delete(`/auth/my-reviews/${reviewId}`);
