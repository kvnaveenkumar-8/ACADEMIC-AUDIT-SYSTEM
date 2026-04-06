import API from "./api";

export const getAllCycles = (params) => API.get("/audit-cycles", { params });
export const getCycleById = (id) => API.get(`/audit-cycles/${id}`);
export const createCycle = (data) => API.post("/audit-cycles", data);
export const updateCycle = (id, data) => API.put(`/audit-cycles/${id}`, data);
export const updateCycleStatus = (id, status) => API.patch(`/audit-cycles/${id}/status`, { status });
export const deleteCycle = (id) => API.delete(`/audit-cycles/${id}`);
