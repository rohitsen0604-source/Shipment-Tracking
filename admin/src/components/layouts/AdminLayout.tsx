"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, RefreshCw, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Button } from "@/components/ui/Button";
import { fetchCurrentAdmin, logoutAdmin } from "@/lib/api/auth";
import { ApiClientError } from "@/lib/api/client";
import type { AdminProfile } from "@/types/auth";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";

export interface AdminLayoutProps {
  children: ReactNode;
  pageTitle?: string;
  pageSubtitle?: string;
  breadcrumb?: string[];
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

export function AdminLayout({
  children,
  pageTitle = "Operations Dashboard",
  breadcrumb,
  searchValue,
  onSearchChange,
}: AdminLayoutProps) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);
  const [authStatus, setAuthStatus] = useState<
    "checking" | "authenticated" | "error"
  >("checking");
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const verifySession = useCallback(async () => {
    setAuthStatus("checking");
    setAuthError(null);
    try {
      const profile = await fetchCurrentAdmin();
      setAdmin(profile);
      setAuthStatus("authenticated");
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 401) {
        router.replace("/login");
        return;
      }
      setAuthStatus("error");
      setAuthError(
        error instanceof Error
          ? error.message
          : "Unable to verify administrator session."
      );
    }
  }, [router]);

  useEffect(() => {
    void verifySession();
  }, [verifySession]);

  const handleLogout = useCallback(async () => {
    setIsLoggingOut(true);
    try {
      await logoutAdmin();
    } catch {
      // Clear local session state and redirect even if API logout errors
    } finally {
      setIsLoggingOut(false);
      router.replace("/login");
    }
  }, [router]);

  if (authStatus === "checking") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4">
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-border-subtle bg-white px-8 py-7 shadow-xs">
          <BrandLogo variant="light" size="md" href="" />
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
            <RefreshCw className="h-3.5 w-3.5 animate-spin text-accent" />
            Verifying administrator session...
          </div>
        </div>
      </div>
    );
  }

  if (authStatus === "error") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4">
        <div className="w-full max-w-md space-y-4 rounded-3xl border border-red-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h2 className="text-base font-bold text-charcoal">
            Backend Connection Required
          </h2>
          <p className="text-sm text-zinc-600">{authError}</p>
          <div className="flex justify-center gap-3 pt-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => void verifySession()}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.replace("/login")}
            >
              Go to Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-canvas text-charcoal print:bg-white">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-border-subtle transition-[width] duration-200 lg:block print:hidden ${
          sidebarCollapsed ? "w-[78px]" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">
          <AdminSidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
            onLogout={() => void handleLogout()}
            isLoggingOut={isLoggingOut}
          />
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-charcoal/50 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-y-0 left-0 z-50 w-68 lg:hidden"
            >
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="absolute right-3 top-5 rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
              <AdminSidebar
                onNavigate={() => setMobileMenuOpen(false)}
                onLogout={() => void handleLogout()}
                isLoggingOut={isLoggingOut}
              />
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          pageTitle={pageTitle}
          breadcrumb={breadcrumb}
          admin={admin}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onLogout={() => void handleLogout()}
        />
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8 print:p-0">{children}</main>
      </div>
    </div>
  );
}
