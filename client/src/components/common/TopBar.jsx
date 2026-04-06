import { Bell, Search } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const getInitials = (name = "") => {
  const parts = name.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

const roleColors = {
  admin: "bg-blue-600",
  faculty: "bg-emerald-600",
  reviewer: "bg-violet-600",
};

export default function TopBar() {
  const { user } = useAuth();
  const initials = getInitials(user?.name);
  const avatarBg = roleColors[user?.role] || "bg-slate-500";

  return (
    <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-slate-100 sticky top-0 z-10">
      <div className="relative w-72">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search..."
          className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
        />
      </div>
      <div className="flex items-center gap-3">
        <button className="relative w-9 h-9 flex items-center justify-center rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-colors">
          <Bell size={16} className="text-slate-500" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full"></span>
        </button>
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 ${avatarBg} rounded-full flex items-center justify-center text-white text-xs font-bold select-none`}>
            {initials}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-slate-700 leading-tight">{user?.name}</span>
            <span className="text-xs text-slate-400 capitalize leading-tight">{user?.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
}