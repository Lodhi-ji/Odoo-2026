"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, getToken, setToken } from "@/lib/api";

// ─── Types ────────────────────────────────────────────────────────────────────

export type Role = "ADMIN" | "ASSET_MANAGER" | "DEPARTMENT_HEAD" | "EMPLOYEE";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  departmentId?: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

// ─── Mock seed accounts (fallback when backend is a stub) ─────────────────────

const MOCK_USERS: (AuthUser & { password: string })[] = [
  { id: "u1", name: "Asha Admin",    email: "admin@assetflow.local",   role: "ADMIN",         password: "Password123!" },
  { id: "u2", name: "Mohan Manager", email: "manager@assetflow.local", role: "ASSET_MANAGER", password: "Password123!" },
  { id: "u3", name: "Diya Head",     email: "head@assetflow.local",    role: "DEPARTMENT_HEAD", password: "Password123!" },
  { id: "u4", name: "Priya Shah",    email: "priya@assetflow.local",   role: "EMPLOYEE",      password: "Password123!" },
  { id: "u5", name: "Raj Patel",     email: "raj@assetflow.local",     role: "EMPLOYEE",      password: "Password123!" },
];

const USER_KEY = "assetflow_user";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function storeUser(user: AuthUser | null) {
  if (typeof window === "undefined") return;
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  else localStorage.removeItem(USER_KEY);
}

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Rehydrate from localStorage on mount
  useEffect(() => {
    const storedUser = getStoredUser();
    const token = getToken();
    if (storedUser && token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUser(storedUser);
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    let loggedInUser: AuthUser;
    let token: string;

    try {
      // Try real backend first
      const res = await api<{ token: string; user: AuthUser }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      loggedInUser = res.user;
      token = res.token;
    } catch (err: unknown) {
      // If backend stub (501) or network error → fall back to mock users
      const status = (err as { status?: number }).status;
      if (status === 501 || status === undefined || (err instanceof TypeError)) {
        const mockUser = MOCK_USERS.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
        );
        if (!mockUser) {
          throw new Error("Invalid email or password.");
        }
        const { password: _pw, ...rest } = mockUser;
        void _pw;
        loggedInUser = rest;
        token = `mock_token_${mockUser.id}`;
      } else {
        throw err;
      }
    }

    setToken(token);
    storeUser(loggedInUser);
    setUser(loggedInUser);
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string) => {
    let loggedInUser: AuthUser;
    let token: string;

    try {
      const res = await api<{ token: string; user: AuthUser }>("/auth/signup", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });
      loggedInUser = res.user;
      token = res.token;
    } catch (err: unknown) {
      const status = (err as { status?: number }).status;
      if (status === 501 || status === undefined || err instanceof TypeError) {
        // Backend stub — create a mock EMPLOYEE session for demo
        loggedInUser = {
          id: `mock_${Date.now()}`,
          name,
          email,
          role: "EMPLOYEE",
        };
        token = `mock_token_${loggedInUser.id}`;
      } else {
        throw err;
      }
    }

    setToken(token);
    storeUser(loggedInUser);
    setUser(loggedInUser);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    storeUser(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
