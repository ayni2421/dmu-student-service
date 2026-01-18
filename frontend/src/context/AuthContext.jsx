
import React, { createContext, useEffect, useState, useCallback } from "react";
import API from "../services/api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    setToken(null);
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);

    // Listen for token expiration events
    const handleTokenExpired = () => {
      logout();
    };
    window.addEventListener("tokenExpired", handleTokenExpired);
    
    return () => {
      window.removeEventListener("tokenExpired", handleTokenExpired);
    };
  }, [logout]);

  const login = async (email, password) => {
    const res = await API.post("/auth/login", { email, password });
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));
    setUser(res.data.user);
    setToken(res.data.token);
  };

  const register = async (name, email, password) => {
    await API.post("/auth/register", { name, email, password });
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Display name for Fast Refresh compatibility
AuthProvider.displayName = "AuthProvider";
