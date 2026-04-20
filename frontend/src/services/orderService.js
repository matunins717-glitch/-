import api from "../api/client";

export const createOrder = () => api.post("/orders");
export const fetchMyOrders = () => api.get("/orders/my");
