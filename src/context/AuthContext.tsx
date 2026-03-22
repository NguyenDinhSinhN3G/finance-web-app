import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as api from "../api/financeApi";
import { clearTokens, getStoredAccessToken, parseAuthResponse } from "../api/client";
import type { UserProfile } from "../types/models";

interface AuthState {
  user: UserProfile | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  isAdmin: boolean;
  login: (usernameOrEmail: string, password: string) => Promise<void>;
  register: (p: {
    username: string;
    email: string;
    phone?: string;
    fullName: string;
    password: string;
  }) => Promise<void>;
  logout: () => void;
  setUser: (u: UserProfile | null) => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }): React.ReactElement {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const me = await api.getProfile();
    setUser(me);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!getStoredAccessToken()) {
        setLoading(false);
        return;
      }
      try {
        const me = await api.getProfile();
        if (!cancelled) setUser(me);
      } catch {
        if (!cancelled) {
          setUser(null);
          clearTokens();
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (usernameOrEmail: string, password: string) => {
    const raw = await api.login({ usernameOrEmail, password });
    const res = parseAuthResponse(raw);
    setUser(res.user);
  }, []);

  const register = useCallback(
    async (p: {
      username: string;
      email: string;
      phone?: string;
      fullName: string;
      password: string;
    }) => {
      const raw = await api.register(p);
      const res = parseAuthResponse(raw);
      setUser(res.user);
    },
    [],
  );

  const logout = useCallback(() => {
    clearTokens();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAdmin: user?.role === "Admin",
      login,
      register,
      logout,
      setUser,
      refreshProfile,
    }),
    [user, loading, login, register, logout, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}
