import { createContext, useContext, useState, useEffect } from "react";
import { loginUser, getMe } from "../services/auth.service";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount, restore session from token
  useEffect(() => {
    const token = localStorage.getItem("aams_token");
    const stored = localStorage.getItem("aams_user");
    if (token && stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem("aams_token");
        localStorage.removeItem("aams_user");
      }
    }
    setLoading(false);
  }, []);

  const login = async ({ email, password }) => {
    try {
      const res = await loginUser({ email, password });
      const { token, user: userData } = res.data;
      localStorage.setItem("aams_token", token);
      localStorage.setItem("aams_user", JSON.stringify(userData));
      setUser(userData);
      return { success: true, role: userData.role };
    } catch (err) {
      const msg = err.response?.data?.message || "Login failed. Please try again.";
      return { success: false, message: msg };
    }
  };

  const logout = () => {
    localStorage.removeItem("aams_token");
    localStorage.removeItem("aams_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
