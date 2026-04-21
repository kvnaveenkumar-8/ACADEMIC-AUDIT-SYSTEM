import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { GraduationCap, Eye, EyeOff, LogIn, Mail, Lock } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState("admin");

  const themeStyles = {
    admin: {
      bg: "from-blue-950 via-slate-900 to-slate-900",
      header: "from-blue-700 to-blue-900",
      button: "from-blue-600 to-blue-800 shadow-blue-500/25",
      ring: "focus:ring-blue-500/20 focus:border-blue-400",
      activeTab: "bg-blue-600 text-white border-blue-600",
    },
    faculty: {
      bg: "from-emerald-950 via-slate-900 to-slate-900",
      header: "from-emerald-600 to-emerald-800",
      button: "from-emerald-600 to-emerald-800 shadow-emerald-500/25",
      ring: "focus:ring-emerald-500/20 focus:border-emerald-400",
      activeTab: "bg-emerald-600 text-white border-emerald-600",
    },
    reviewer: {
      bg: "from-purple-950 via-slate-900 to-slate-900",
      header: "from-purple-700 to-purple-900",
      button: "from-purple-600 to-purple-800 shadow-purple-500/25",
      ring: "focus:ring-purple-500/20 focus:border-purple-400",
      activeTab: "bg-purple-600 text-white border-purple-600",
    }
  };
  const theme = themeStyles[selectedRole];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    setError("");
    const result = await login(form);
    setLoading(false);
    if (result.success) {
      navigate(`/${result.role}`);
    } else {
      setError(result.message);
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br transition-colors duration-500 flex items-center justify-center p-4 ${theme.bg}`}>
      {/* Background dot pattern */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle at 25px 25px, white 2px, transparent 0)",
          backgroundSize: "50px 50px",
        }}
      />

      <div className="w-full max-w-md relative">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden transition-all duration-500">
          {/* Header */}
          <div className={`bg-gradient-to-r px-6 md:px-8 py-6 md:py-8 text-white transition-colors duration-500 ${theme.header}`}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <GraduationCap size={22} />
              </div>
              <div>
                <p className="font-bold tracking-widest text-sm">AAMS</p>
                <p className="text-xs text-white/60">Academic Audit Management System</p>
              </div>
            </div>
            <h1 className="text-2xl font-bold">Welcome back</h1>
            <p className="text-white/70 text-sm mt-1">Sign in to continue to your portal</p>
          </div>

          {/* Role selector tabs */}
          <div className="px-5 md:px-8 pt-5 pb-0">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2 transition-colors duration-500">
              Login As
            </p>
            <div className="grid grid-cols-3 gap-2">
              {["admin", "faculty", "reviewer"].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => { setSelectedRole(role); setError(""); }}
                  className={`py-1.5 rounded-xl text-xs font-semibold capitalize border transition-all duration-300 ${
                    selectedRole === role
                      ? themeStyles[role].activeTab
                      : "bg-slate-50 text-slate-500 border-slate-200 hover:border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-5 md:px-8 py-5 space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@aams.edu"
                  required
                  className={`w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 transition-colors duration-500 bg-slate-50 ${theme.ring}`}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter your password"
                  required
                  className={`w-full pl-9 pr-11 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 transition-colors duration-500 bg-slate-50 ${theme.ring}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-600 text-sm rounded-xl px-4 py-3">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full bg-gradient-to-r text-white py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg disabled:opacity-60 duration-500 ${theme.button}`}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn size={16} /> Sign In
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-slate-500 text-xs mt-4">
          © 2025 AAMS · Academic Audit Management System
        </p>
      </div>
    </div>
  );
}
