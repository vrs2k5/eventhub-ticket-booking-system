import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import EventsPage from "./pages/EventsPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import DashboardLayout from "./components/DashboardLayout";
import {
  ProtectedRoute,
  GuestRoute,
  AdminRoute,
} from "./components/ProtectedRoute";

function AdminPlaceholder() {
  return (
    <section>
      <h1 className="text-3xl font-bold text-slate-900">
        Admin Dashboard
      </h1>
      <p className="mt-2 text-slate-500">
        This page is under development.
      </p>
    </section>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/events" element={<EventsPage />} />
          <Route path="/bookings" element={<MyBookingsPage />} />

          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminPlaceholder />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/events" replace />} />
    </Routes>
  );
}
