import API from "./api";

export const getAllSubmissions = (params) => API.get("/submissions", { params });
export const getSubmissionById = (id) => API.get(`/submissions/${id}`);

export const createSubmission = (formData) =>
  API.post("/submissions", formData, { headers: { "Content-Type": "multipart/form-data" } });

export const updateSubmission = (id, formData) =>
  API.put(`/submissions/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } });

export const assignReviewer = (id, reviewerId) =>
  API.patch(`/submissions/${id}/assign`, { reviewerId });

export const deleteSubmission = (id) => API.delete(`/submissions/${id}`);
