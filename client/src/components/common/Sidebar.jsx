import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard, Users, RefreshCcw, BarChart3,
  User, ClipboardList, LogOut, ChevronRight,
  GraduationCap, UserCheck
} from "lucide-react";

const navConfig = {
  admin: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
    { label: "User Management", icon: Users, path: "/admin/users" },
    { label: "Audit Cycles", icon: RefreshCcw, path: "/admin/audit-cycles" },
    { label: "Assign Reviews", icon: UserCheck, path: "/admin/assign-reviews" },
    { label: "Reports", icon: BarChart3, path: "/admin/reports" },
  ],
  faculty: [
    { label: "My Profile", icon: User, path: "/faculty/profile" },
    { label: "Audit Submission", icon: ClipboardList, path: "/faculty/submission" },
  ],
  reviewer: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/reviewer/dashboard" },
    { label: "Assigned Audits", icon: ClipboardList, path: "/reviewer/assigned" },
  ],
};

const roleColors = {
  admin: { bg: "from-blue-900 to-blue-800", accent: "bg-blue-600", badge: "bg-blue-500" },
  faculty: { bg: "from-emerald-900 to-emerald-800", accent: "bg-emerald-600", badge: "bg-emerald-500" },
  reviewer: { bg: "from-violet-900 to-violet-800", accent: "bg-violet-600", badge: "bg-violet-500" },
};

const getInitials = (name = "") => {
  const parts = name.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const nav = navConfig[user?.role] || [];
  const colors = roleColors[user?.role] || roleColors.admin;
  const initials = getInitials(user?.name);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className={`w-64 flex flex-col bg-gradient-to-b ${colors.bg} text-white shadow-2xl flex-shrink-0`}>
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 ${colors.accent} rounded-lg flex items-center justify-center shadow-lg`}>
            <GraduationCap size={20} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-sm tracking-widest text-white">AAMS</p>
            <p className="text-xs text-white/50 tracking-wide">Academic Audit System</p>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 ${colors.badge} rounded-full flex items-center justify-center font-bold text-sm shadow select-none`}>
            {initials}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-semibold truncate">{user?.name}</p>
            <span className="text-xs text-white/50 capitalize">{user?.role}</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="px-3 text-xs font-semibold text-white/30 uppercase tracking-widest mb-3">Navigation</p>
        {nav.map(({ label, icon: Icon, path }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                isActive
                  ? `${colors.accent} text-white shadow-lg`
                  : "text-white/60 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Icon size={18} />
            <span className="flex-1">{label}</span>
            <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:bg-red-500/20 hover:text-red-300 transition-all"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}