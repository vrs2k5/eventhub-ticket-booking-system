import { createContext } from "react";
import type { AuthSession } from "../types";

export interface AuthContextValue {
  session: AuthSession | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

export const AuthContext =
  createContext<AuthContextValue | undefined>(undefined);
