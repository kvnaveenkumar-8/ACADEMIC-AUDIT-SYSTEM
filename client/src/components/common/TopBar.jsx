import { Bell, Search, AlertCircle, CheckCircle, Info } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useState, useEffect, useRef } from "react";
import { getUserNotifications } from "../../services/user.service";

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
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const initials = getInitials(user?.name);
  const avatarBg = roleColors[user?.role] || "bg-slate-500";

  useEffect(() => {
    if (user) {
      getUserNotifications()
        .then(res => setNotifications(res.data.notifications || []))
        .catch(console.error);
    }
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getNotificationIcon = (type) => {
    if (type === 'success') return <CheckCircle size={14} className="text-emerald-500" />;
    if (type === 'error' || type === 'warning') return <AlertCircle size={14} className="text-amber-500" />;
    return <Info size={14} className="text-blue-500" />;
  };

  return (
    <div className="flex items-center justify-between px-4 md:px-6 py-3 md:py-4 bg-white border-b border-slate-100 sticky top-0 z-30 gap-2 md:gap-4">
      <div className="relative flex-1 md:w-72 md:flex-none">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search..."
          className="w-full pl-8 md:pl-9 pr-3 md:pr-4 py-2 text-[13px] md:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
        />
      </div>
      <div className="flex items-center gap-3">
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            className="relative w-9 h-9 flex items-center justify-center rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-colors"
          >
            <Bell size={16} className="text-slate-500" />
            {notifications.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse"></span>
            )}
          </button>
          
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-[300px] md:w-80 bg-white rounded-xl shadow-2xl border border-slate-100 overflow-hidden z-50 max-w-[90vw]">
              <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-700">Notifications</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-600">
                  {notifications.length}
                </span>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center text-slate-400 text-sm">
                    No new notifications
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className="px-4 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors flex gap-3">
                      <div className="mt-0.5">{getNotificationIcon(n.type)}</div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{n.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5 leading-snug">{n.message}</p>
                        <p className="text-[10px] text-slate-400 mt-1 font-medium text-right">
                          {new Date(n.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 ${avatarBg} rounded-full flex items-center justify-center text-white text-xs font-bold select-none`}>
            {initials}
          </div>
          <div className="hidden md:flex flex-col">
            <span className="text-sm font-semibold text-slate-700 leading-tight">{user?.name}</span>
            <span className="text-xs text-slate-400 capitalize leading-tight">{user?.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
}