import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch, getAuthToken, setAuthToken } from "@/lib/api";
import type { UserRole } from "@/lib/constants";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone: string;
  location: string;
  headline: string;
  bio: string;
  skills: string;
  experienceSummary: string;
  educationSummary: string;
}

export interface EmployerProfileSummary {
  id: string;
  userId: string;
  companyName: string;
  industry: string;
  companySize: string;
  website: string;
  location: string;
  foundedYear: number | null;
  description: string;
}

export interface UploadedDocSummary {
  id: string;
  originalFileName: string;
  mimeType: string;
  fileSizeBytes: number;
  isDefaultCv: boolean;
  uploadedAt: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  employerProfile: EmployerProfileSummary | null;
  documents: UploadedDocSummary[];
  loading: boolean;
  setSessionTokenAndRefresh: (token: string) => Promise<void>;
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [employerProfile, setEmployerProfile] = useState<EmployerProfileSummary | null>(
    null
  );
  const [documents, setDocuments] = useState<UploadedDocSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setEmployerProfile(null);
      setDocuments([]);
      setLoading(false);
      return;
    }

    try {
      const res = await apiFetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setAuthToken(null);
        setUser(null);
        setEmployerProfile(null);
        setDocuments([]);
        return;
      }
      const data = await res.json();
      if (!data.user) {
        setAuthToken(null);
      }
      setUser(data.user ?? null);
      setEmployerProfile(data.employerProfile ?? null);
      setDocuments(data.documents ?? []);
    } catch {
      setUser(null);
      setEmployerProfile(null);
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const setSessionTokenAndRefresh = useCallback(
    async (token: string) => {
      setAuthToken(token);
      await refreshAuth();
    },
    [refreshAuth]
  );

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const logout = useCallback(async () => {
    await apiFetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    setAuthToken(null);
    setUser(null);
    setEmployerProfile(null);
    setDocuments([]);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        employerProfile,
        documents,
        loading,
        setSessionTokenAndRefresh,
        refreshAuth,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
