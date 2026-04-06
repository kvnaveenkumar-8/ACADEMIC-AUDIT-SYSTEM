import API from "./api";

export const getAdminDashboard = () => API.get("/reports/admin-dashboard");
export const getFacultyDashboard = () => API.get("/reports/faculty-dashboard");
export const getReviewerDashboard = () => API.get("/reports/reviewer-dashboard");
export const getComplianceReport = (cycleId) => API.get(`/reports/compliance/${cycleId}`);
