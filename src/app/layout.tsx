import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { eq } from "drizzle-orm";
import { ensureDb } from "@/db/bootstrap";
import { employerProfiles } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import type { UserRole } from "@/lib/constants";
import { AuthProvider, type AuthUser, type EmployerProfileSummary } from "@/components/AuthProvider";
import { ToastProvider } from "@/components/ToastProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Jobs&Talentz | Modern Job Recruitment & Application Platform",
  description:
    "Connect with top Nigerian and global employers, upload your CV securely, apply to curated roles, and track every stage of your hiring journey.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let initialUser: AuthUser | null = null;
  let initialEmployerProfile: EmployerProfileSummary | null = null;

  try {
    const current = await getCurrentUser();
    if (current) {
      initialUser = {
        ...current,
        role: current.role as UserRole,
      };
      if (current.role === "employer") {
        const db = await ensureDb();
        const [profile] = await db
          .select()
          .from(employerProfiles)
          .where(eq(employerProfiles.userId, current.id))
          .limit(1);
        if (profile) {
          initialEmployerProfile = profile;
        }
      }
    }
  } catch {
    // Render gracefully if initial auth check fails
  }

  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased">
        <ToastProvider>
          <AuthProvider
            initialUser={initialUser}
            initialEmployerProfile={initialEmployerProfile}
          >
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
