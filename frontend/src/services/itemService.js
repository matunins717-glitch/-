import api from "../api/client";

export const fetchItems = (params) => api.get("/items", { params });
export const fetchItem = (id) => api.get(`/items/${id}`);
export const fetchPopularItems = () => api.get("/items/popular");
