import api from "../api/client";

export const fetchCart = () => api.get("/cart");
export const addToCartApi = (itemId, quantity = 1) =>
  api.post("/cart", { itemId, quantity });
export const updateCartItemApi = (itemId, quantity) =>
  api.put(`/cart/${itemId}`, { quantity });
export const removeCartItemApi = (itemId) => api.delete(`/cart/${itemId}`);
