import API from "./api";

export const getAllUsers = (params) => API.get("/users", { params });
export const getUserById = (id) => API.get(`/users/${id}`);
export const createUser = (data) => API.post("/users", data);
export const updateUser = (id, data) => API.put(`/users/${id}`, data);
export const toggleUserStatus = (id) => API.patch(`/users/${id}/toggle-status`);
export const deleteUser = (id) => API.delete(`/users/${id}`);
export const updateProfile = (data) => API.put("/users/profile", data);
export const bulkUploadUsers = (formData) => API.post("/users/bulk-upload", formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const getUserNotifications = () => API.get("/users/notifications");
