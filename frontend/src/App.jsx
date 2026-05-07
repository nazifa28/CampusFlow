import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import EventDetailPage from "./pages/EventDetailPage";
import CreateEventPage from "./pages/CreateEventPage";
import CalendarPage from "./pages/CalendarPage";
import ProfilePage from "./pages/ProfilePage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import CategoryPage from "./pages/CategoryPage";
import TrendingEventsPage from "./pages/TrendingEventsPage";
import OrganizerDashboardPage from "./pages/OrganizerDashboardPage";
import WaitlistPage from "./pages/WaitlistPage";

const App = () => (
  <>
    <Navbar />
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
      <Route path="/events/:id" element={<EventDetailPage />} />
      <Route path="/categories/:category" element={<CategoryPage />} />
      <Route path="/trending" element={<TrendingEventsPage />} />
      <Route
        path="/events/create"
        element={
          <ProtectedRoute roles={["organizer", "faculty", "admin"]}>
            <CreateEventPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/create-event"
        element={
          <ProtectedRoute roles={["organizer", "faculty", "admin"]}>
            <CreateEventPage />
          </ProtectedRoute>
        }
      />
      <Route path="/calendar" element={<CalendarPage />} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
      <Route
        path="/organizer"
        element={
          <ProtectedRoute roles={["organizer", "faculty", "admin"]}>
            <OrganizerDashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/waitlist"
        element={
          <ProtectedRoute roles={["organizer", "faculty", "admin"]}>
            <WaitlistPage />
          </ProtectedRoute>
        }
      />
      <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminDashboardPage /></ProtectedRoute>} />
    </Routes>
  </>
);

export default App;
