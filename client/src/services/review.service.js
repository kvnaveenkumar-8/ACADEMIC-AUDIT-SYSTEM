import API from "./api";

export const getAllReviews = () => API.get("/reviews");
export const getMyReviews = () => API.get("/reviews/my");
export const getReviewsBySubmission = (submissionId) => API.get(`/reviews/submission/${submissionId}`);
export const submitReview = (data) => API.post("/reviews", data);
export const updateReview = (id, data) => API.put(`/reviews/${id}`, data);
