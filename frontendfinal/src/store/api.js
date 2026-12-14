import axios from "axios";

// Backend address comes from .env (VITE_API_URL)
export const SERVER_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const api = axios.create({ baseURL: `${SERVER_URL}/api` });

// Send the login token with every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If a request fails, give back only the backend's message (e.g. "Invalid email or password").
// Redux Toolkit then puts it in action.error.message
api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error.response?.data?.message || "Cannot reach the server")
);

export default api;
