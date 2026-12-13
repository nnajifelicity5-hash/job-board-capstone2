"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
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
  refreshAuth: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
  initialUser = null,
  initialEmployerProfile = null,
}: {
  children: React.ReactNode;
  initialUser?: AuthUser | null;
  initialEmployerProfile?: EmployerProfileSummary | null;
}) {
  const [user, setUser] = useState<AuthUser | null>(initialUser);
  const [employerProfile, setEmployerProfile] = useState<EmployerProfileSummary | null>(
    initialEmployerProfile
  );
  const [documents, setDocuments] = useState<UploadedDocSummary[]>([]);
  const [loading, setLoading] = useState(initialUser === null);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        setEmployerProfile(null);
        setDocuments([]);
        return;
      }
      const data = await res.json();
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

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setEmployerProfile(null);
    setDocuments([]);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, employerProfile, documents, loading, refreshAuth, logout }}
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
