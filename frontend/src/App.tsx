import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import {
  ProtectedRoute,
  GuestRoute,
} from "./components/ProtectedRoute";
import { useAuth } from "./hooks/useAuth";

function DashboardPlaceholder() {
  const { session, logout } = useAuth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-bold">
          Welcome, {session?.user.name}
        </h1>

        <p className="mt-2 text-slate-600">
          Role: {session?.user.role}
        </p>

        <p className="mt-2 text-green-600">
          Authentication successful!
        </p>

        <button
          onClick={logout}
          className="mt-6 rounded-lg bg-slate-900 px-5 py-3 text-white"
        >
          Logout
        </button>
      </div>
    </main>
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
        <Route path="/events" element={<DashboardPlaceholder />} />
      </Route>

      <Route path="*" element={<Navigate to="/events" replace />} />
    </Routes>
  );
}
