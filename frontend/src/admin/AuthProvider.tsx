import { createContext, useCallback, useContext, useEffect, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

type AuthCtx = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (u: User) => void;
};

const Ctx = createContext<AuthCtx | null>(null);
const KEY = ["auth", "me"];

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: KEY,
    queryFn: () => api<{ user: User }>("/auth/me").then((r) => r.user).catch(() => null),
    staleTime: 5 * 60_000,
    retry: false,
  });

  const setUser = useCallback((u: User | null) => qc.setQueryData(KEY, u), [qc]);

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener("auth:unauthorized", onUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", onUnauthorized);
  }, [setUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { user } = await api<{ user: User }>("/auth/login", { method: "POST", body: { email, password } });
      setUser(user);
    },
    [setUser]
  );

  const logout = useCallback(async () => {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    qc.removeQueries({ predicate: (q) => q.queryKey[0] === "admin" });
    setUser(null);
  }, [qc, setUser]);

  return (
    <Ctx.Provider value={{ user: data ?? null, loading: isLoading, login, logout, setUser }}>{children}</Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside <AuthProvider>");
  return c;
}
