import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5003/api",
});

// Attach token automatically to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration and authentication errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const errorMessage = error.response?.data?.message;
      const currentPath = window.location.pathname;

      // Handle token expiration - but don't redirect if on public pages
      if (errorMessage?.toLowerCase().includes("token") || errorMessage?.toLowerCase().includes("expired")) {
        // Clear authentication data
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        // Only redirect if on protected pages (not home, login, register, or campus-guide)
        const publicPages = ['/', '/login', '/register', '/campus-guide', '/forgot-password', '/reset-password', '/verify-email'];
        if (!publicPages.includes(currentPath)) {
          // Dispatch custom event for AuthContext to handle
          window.dispatchEvent(new CustomEvent("tokenExpired"));
          // Redirect to login with a message
          window.location.href = "/login?expired=true";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default API;
