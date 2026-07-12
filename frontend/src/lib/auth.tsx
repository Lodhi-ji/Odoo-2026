"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { api, getToken, setToken } from "@/lib/api";

export type Role = "ADMIN" | "ASSET_MANAGER" | "DEPARTMENT_HEAD" | "EMPLOYEE";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  departmentId?: string | null;
  departmentName?: string | null;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  signup: (
    name: string,
    email: string,
    password: string,
    departmentId: string,
  ) => Promise<AuthUser>;
  logout: () => void;
}

const USER_KEY = "assetflow_user";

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

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      const token = getToken();
      if (!token) {
        if (!cancelled) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      // Show cached user immediately, then refresh role/profile from the API
      const storedUser = getStoredUser();
      if (storedUser && !cancelled) setUser(storedUser);

      try {
        const me = await api<AuthUser>("/auth/me");
        if (cancelled) return;
        storeUser(me);
        setUser(me);
      } catch {
        if (cancelled) return;
        // Token invalid / user deleted — clear session
        setToken(null);
        storeUser(null);
        setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api<{ token: string; user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setToken(res.token);
    storeUser(res.user);
    setUser(res.user);
    return res.user;
  }, []);

  const signup = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      departmentId: string,
    ) => {
      const res = await api<{ token: string; user: AuthUser }>("/auth/signup", {
        method: "POST",
        body: JSON.stringify({ name, email, password, departmentId }),
      });
      setToken(res.token);
      storeUser(res.user);
      setUser(res.user);
      return res.user;
    },
    [],
  );

  const logout = useCallback(() => {
    setToken(null);
    storeUser(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
