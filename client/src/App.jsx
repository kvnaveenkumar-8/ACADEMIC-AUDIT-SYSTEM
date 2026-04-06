import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import LoginPage from "./pages/LoginPage";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import UserManagement from "./pages/admin/UserManagement";
import AuditCycles from "./pages/admin/AuditCycles";
import Reports from "./pages/admin/Reports";
import AssignReviews from "./pages/admin/AssignReviews";

// Faculty Pages
import MyProfile from "./pages/faculty/MyProfile";
import AuditSubmission from "./pages/faculty/AuditSubmission";

// Reviewer Pages
import ReviewerDashboard from "./pages/reviewer/Dashboard";
import AssignedAudits from "./pages/reviewer/AssignedAudits";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<ProtectedRoute role="admin" />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<UserManagement />} />
            <Route path="audit-cycles" element={<AuditCycles />} />
            <Route path="assign-reviews" element={<AssignReviews />} />
            <Route path="reports" element={<Reports />} />
            <Route index element={<Navigate to="dashboard" />} />
          </Route>

          {/* Faculty Routes */}
          <Route path="/faculty" element={<ProtectedRoute role="faculty" />}>
            <Route path="profile" element={<MyProfile />} />
            <Route path="submission" element={<AuditSubmission />} />
            <Route index element={<Navigate to="profile" />} />
          </Route>

          {/* Reviewer Routes */}
          <Route path="/reviewer" element={<ProtectedRoute role="reviewer" />}>
            <Route path="dashboard" element={<ReviewerDashboard />} />
            <Route path="assigned" element={<AssignedAudits />} />
            <Route index element={<Navigate to="dashboard" />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}