import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api",
});

// Send the login token with every request (same key as the React app)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
