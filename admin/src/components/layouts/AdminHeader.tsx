"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  PackagePlus,
  Search,
  Settings,
  User,
} from "lucide-react";
import type { AdminProfile } from "@/types/auth";

export interface AdminHeaderProps {
  pageTitle: string;
  breadcrumb?: string[];
  admin: AdminProfile | null;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onOpenMobileMenu: () => void;
  onLogout: () => void;
}

export function AdminHeader({
  pageTitle,
  breadcrumb = ["Dashboard"],
  admin,
  searchValue,
  onSearchChange,
  onOpenMobileMenu,
  onLogout,
}: AdminHeaderProps) {
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!profileOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileOpen]);

  const initials = admin?.name
    ? admin.name
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "AD";

  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface/95 backdrop-blur-sm print:hidden">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={onOpenMobileMenu}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border-subtle text-charcoal transition-colors hover:bg-surface-muted lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <nav
              aria-label="Breadcrumb"
              className="hidden items-center gap-1 text-[11px] font-medium text-zinc-400 sm:flex"
            >
              {breadcrumb.map((crumb, idx) => (
                <span key={crumb} className="inline-flex items-center gap-1">
                  {idx > 0 ? <ChevronRight className="h-3 w-3" /> : null}
                  <span
                    className={
                      idx === breadcrumb.length - 1 ? "text-zinc-600" : ""
                    }
                  >
                    {crumb}
                  </span>
                </span>
              ))}
            </nav>
            <h1 className="truncate text-base font-semibold tracking-tight text-charcoal">
              {pageTitle}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {onSearchChange ? (
            <div className="hidden items-center gap-2 rounded-xl border border-border-subtle bg-canvas px-3 py-1.5 transition-colors focus-within:border-accent focus-within:bg-white md:flex">
              <Search className="h-3.5 w-3.5 text-zinc-400" />
              <input
                type="search"
                value={searchValue ?? ""}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Quick search tracking..."
                className="w-44 bg-transparent text-xs text-charcoal placeholder:text-zinc-400 focus:outline-none lg:w-56"
              />
            </div>
          ) : null}

          <Link
            href="/shipments/create"
            className="hidden min-h-[38px] items-center gap-1.5 rounded-xl bg-accent px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover sm:inline-flex"
          >
            <PackagePlus className="h-3.5 w-3.5" />
            Create Shipment
          </Link>

          {/* Admin Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              onClick={() => setProfileOpen((prev) => !prev)}
              className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-xl border border-border-subtle bg-surface px-2.5 py-1.5 text-left transition-colors hover:bg-surface-muted"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-charcoal text-[11px] font-bold text-white">
                {initials}
              </span>
              <span className="hidden flex-col leading-tight sm:flex">
                <span className="text-xs font-semibold text-charcoal">
                  {admin?.name ?? "Admin"}
                </span>
                <span className="text-[10px] text-zinc-500">
                  {admin?.email ?? ""}
                </span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-150 ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {profileOpen ? (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 mt-2 w-56 rounded-2xl border border-border-subtle bg-white p-2 shadow-[0_14px_32px_rgba(20,21,24,0.12)]"
                >
                  <div className="border-b border-zinc-100 px-3 py-2">
                    <p className="truncate text-xs font-semibold text-charcoal">
                      {admin?.name ?? "Administrator"}
                    </p>
                    <p className="truncate text-[11px] text-zinc-500">
                      {admin?.email ?? ""}
                    </p>
                  </div>

                  <Link
                    role="menuitem"
                    href="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="mt-1 flex min-h-[38px] items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-surface-muted hover:text-charcoal"
                  >
                    <User className="h-3.5 w-3.5" />
                    Profile &amp; Password
                  </Link>
                  <Link
                    role="menuitem"
                    href="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex min-h-[38px] items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-surface-muted hover:text-charcoal"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Company Settings
                  </Link>

                  <button
                    role="menuitem"
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="mt-1 flex min-h-[38px] w-full cursor-pointer items-center gap-2 rounded-xl border-t border-zinc-100 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}
