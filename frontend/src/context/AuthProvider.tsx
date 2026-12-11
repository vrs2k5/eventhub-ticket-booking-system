import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AuthContext } from "./auth-context";
import { login as loginRequest } from "../api/auth.api";
import type { AuthSession } from "../types";

const STORAGE_KEY = "event_booking_session";

function getExpiry(token: string): number {
  try {
    const payload = token.split(".")[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const decoded = JSON.parse(atob(payload));

    return typeof decoded.exp === "number"
      ? decoded.exp * 1000
      : 0;
  } catch {
    return 0;
  }
}

function loadSession(): AuthSession | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);

    if (!stored) return null;

    const session = JSON.parse(stored) as AuthSession;

    if (
      !session.user ||
      !session.token ||
      getExpiry(session.token) <= Date.now()
    ) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return session;
  } catch {
    return null;
  }
}

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [session, setSession] =
    useState<AuthSession | null>(loadSession);

  async function login(email: string, password: string) {
    const result = await loginRequest(email, password);

    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(result)
    );

    setSession(result);
  }

  function logout() {
    sessionStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }

  useEffect(() => {
    if (!session) return;

    const remaining =
      getExpiry(session.token) - Date.now();

    const timer = window.setTimeout(() => {
      sessionStorage.removeItem(STORAGE_KEY);
      setSession(null);
    }, Math.max(0, remaining));

    return () => window.clearTimeout(timer);
  }, [session]);

  return (
    <AuthContext.Provider
      value={{
        session,
        login,
        logout,
        isAuthenticated: session !== null,
        isAdmin: session?.user.role === "ADMIN",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
