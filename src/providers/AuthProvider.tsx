"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  fetchCurrentUserRequest,
  googleLoginRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
} from "@/services/authService";
import type { AuthUser, LoginPayload, RegisterPayload } from "@/types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refreshUser: () => Promise<AuthUser | null>;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (
    payload: RegisterPayload
  ) => Promise<{ user: AuthUser; message: string }>;
  loginWithGoogle: (idToken: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const response = await fetchCurrentUserRequest();
      const currentUser = response.data?.user ?? null;
      setUser(currentUser);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadSession = async () => {
      try {
        const response = await fetchCurrentUserRequest();
        if (active) {
          setUser(response.data?.user ?? null);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadSession();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload): Promise<AuthUser> => {
    const response = await loginRequest(payload);
    const loggedInUser = response.data?.user;
    if (!loggedInUser) {
      throw new Error("Invalid login response from server.");
    }
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(
    async (
      payload: RegisterPayload
    ): Promise<{ user: AuthUser; message: string }> => {
      const response = await registerRequest(payload);
      const registeredUser = response.data?.user;
      if (!registeredUser) {
        throw new Error("Invalid registration response from server.");
      }
      return {
        user: registeredUser,
        message: response.message,
      };
    },
    []
  );

  const loginWithGoogle = useCallback(
    async (idToken: string): Promise<AuthUser> => {
      const response = await googleLoginRequest(idToken);
      const loggedInUser = response.data?.user;
      if (!loggedInUser) {
        throw new Error("Invalid Google login response from server.");
      }
      setUser(loggedInUser);
      return loggedInUser;
    },
    []
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutRequest();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      refreshUser,
      login,
      register,
      loginWithGoogle,
      logout,
    }),
    [user, isLoading, refreshUser, login, register, loginWithGoogle, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
