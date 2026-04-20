import api from "../api/client";

export const adminFetchUsers = () => api.get("/admin/users");
export const adminUpdateUser = (id, payload) => api.patch(`/admin/users/${id}`, payload);
export const adminFetchOrders = () => api.get("/admin/orders");
export const adminUpdateOrder = (id, payload) =>
  api.patch(`/admin/orders/${id}`, payload);
export const adminFetchItems = () => api.get("/admin/items");
export const adminCreateItem = (payload) => api.post("/admin/items", payload);
export const adminUpdateItem = (id, payload) => api.put(`/admin/items/${id}`, payload);
export const adminDeleteItem = (id) => api.delete(`/admin/items/${id}`);
export const adminFetchReviews = () => api.get("/admin/reviews");
export const adminDeleteReview = (id) => api.delete(`/admin/reviews/${id}`);
