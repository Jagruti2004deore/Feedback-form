// src/App.js
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Landing from "./pages/Landing";
import AuthPage from "./pages/AuthPage";
import FeedbackForm from "./pages/FeedbackForm";
import ThankYou from "./pages/ThankYou";
import EventsPage from "./pages/EventsPage";
import AdminDashboard from "./pages/AdminDashboard";
import NavBar from "./components/NavBar";
import { useAuth } from "./auth/AuthProvider";

//  Wrapper for protected routes
function Private({ children, adminOnly = false }) {
  const { user, ready } = useAuth();

  if (!ready) return <div>Loading...</div>; 
  if (!user) return <Navigate to="/auth" replace />;
  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/feedback" replace />;
  }

  return children;
}

export default function App() {
  return (
    <>
      <NavBar />
      <div className="container container-card">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/events" element={<EventsPage />} />
          <Route path="/thank-you" element={<ThankYou />} />

          {/* Protected routes */}
          <Route
            path="/feedback"
            element={
              <Private>
                <FeedbackForm />
              </Private>
            }
          />
          <Route
            path="/admin"
            element={
              <Private adminOnly={true}>
                <AdminDashboard />
              </Private>
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </>
  );
}
