import api from "../api/client";

export const fetchReviews = (itemId) => api.get(`/reviews/${itemId}`);
export const createReview = (itemId, payload) =>
  api.post(`/reviews/${itemId}`, payload);
