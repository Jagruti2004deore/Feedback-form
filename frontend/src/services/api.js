// src/services/api.js
import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

//  Attach token from localStorage or sessionStorage on every request
api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired token errors globally (optional, but useful)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response &&
      error.response.status === 401 &&
      (localStorage.getItem("token") || sessionStorage.getItem("token"))
    ) {
      // Clear invalid tokens
      localStorage.removeItem("token");
      sessionStorage.removeItem("token");
      // Optional: force reload to login page
      window.location.href = "/auth";
    }
    return Promise.reject(error);
  }
);

// ---------- API endpoints ---------- //

// Auth
export const authRegister = (payload) => api.post("/auth/register", payload);
export const authLogin = (payload) => api.post("/auth/login", payload);
export const authVerify = () => api.get("/auth/profile");

// Users
export const getProfile = () => api.get("/users/profile");
export const fetchUsers = (params) => api.get("/users", { params });

// Feedback
export const postFeedback = (payload) => api.post("/feedback", payload);
export const fetchFeedbacks = (params) => api.get("/feedback/all", { params }); // admin only
export const fetchFeedbackStats = () => api.get("/feedback/all"); // admin only

// Events
export const fetchEvents = () => api.get("/events"); // public
export const fetchAllEvents = () => api.get("/events/all"); // admin
export const createEvent = (payload) => api.post("/events", payload);
export const updateEvent = (id, payload) => api.put(`/events/${id}`, payload);
export const deleteEvent = (id) => api.delete(`/events/${id}`);

export default api;
