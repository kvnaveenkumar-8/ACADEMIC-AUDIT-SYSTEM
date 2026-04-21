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
    <aside className={`fixed bottom-0 left-0 w-full z-50 flex flex-row md:relative md:w-64 md:flex-col bg-gradient-to-r md:bg-gradient-to-b ${colors.bg} text-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] md:shadow-2xl flex-shrink-0`}>
      {/* Logo */}
      <div className="hidden md:block px-6 py-5 border-b border-white/10">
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
      <div className="hidden md:block px-6 py-4 border-b border-white/10">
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
      <nav className="flex-1 flex flex-row md:flex-col px-2 md:px-3 py-2 md:py-4 gap-1 md:space-y-1 justify-around md:justify-start items-center md:items-stretch overflow-x-auto">
        <p className="hidden md:block px-3 text-xs font-semibold text-white/30 uppercase tracking-widest mb-3">Navigation</p>
        {nav.map(({ label, icon: Icon, path }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex flex-col md:flex-row items-center md:justify-start gap-1 md:gap-3 px-3 py-2 md:py-2.5 rounded-lg text-xs md:text-sm font-medium transition-all group ${
                isActive
                  ? `${colors.accent} text-white md:shadow-lg bg-white/10 md:bg-transparent`
                  : "text-white/60 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Icon className="w-5 h-5 md:w-[18px] md:h-[18px]" />
            <span className="hidden md:block flex-1">{label}</span>
            <span className="md:hidden block text-[9px] mt-0.5 truncate max-w-[60px] text-center">{label}</span>
            <ChevronRight size={14} className="hidden md:block opacity-0 group-hover:opacity-100 transition-opacity" />
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="flex px-2 md:px-3 py-2 md:py-4 border-l md:border-l-0 md:border-t border-white/10 items-center justify-center md:items-stretch">
        <button
          onClick={handleLogout}
          className="flex flex-col md:flex-row items-center md:justify-start gap-1 md:gap-3 px-3 py-2 md:py-2.5 rounded-lg text-xs md:text-sm font-medium text-white/60 hover:bg-red-500/20 hover:text-red-300 transition-all flex-1"
        >
          <LogOut className="w-5 h-5 md:w-[18px] md:h-[18px]" />
          <span className="hidden md:inline">Logout</span>
          <span className="md:hidden block text-[9px] mt-0.5">Logout</span>
        </button>
      </div>
    </aside>
  );
}