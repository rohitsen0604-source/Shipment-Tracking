"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  BarChart3,
  ChevronsLeft,
  ChevronsRight,
  Globe,
  History,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  PackagePlus,
  Settings,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { cn } from "@/lib/utils";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "All Shipments", href: "/shipments", icon: Package },
  { label: "Create Shipment", href: "/shipments/create", icon: PackagePlus },
  { label: "Update Status", href: "/shipments/update-status", icon: History },
  { label: "Tracking History", href: "/tracking-history", icon: History },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Website CMS", href: "/website-cms", icon: Globe },
  { label: "Enquiries", href: "/enquiries", icon: MessageSquare },
  { label: "Settings", href: "/settings", icon: Settings },
];

export interface AdminSidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  onLogout: () => void;
  isLoggingOut?: boolean;
}

export function AdminSidebar({
  collapsed = false,
  onToggleCollapse,
  onNavigate,
  onLogout,
  isLoggingOut = false,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className={cn(
        "flex h-full flex-col justify-between bg-charcoal py-6 text-white transition-all duration-200",
        collapsed ? "px-2.5" : "px-4"
      )}
    >
      <div className="space-y-7">
        <div
          className={cn(
            "flex items-center",
            collapsed ? "justify-center px-0" : "justify-between px-2"
          )}
        >
          {collapsed ? (
            <Link
              href="/dashboard"
              title="Dashboard"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-charcoal-soft text-white"
            >
              <Package className="h-4 w-4 text-accent" />
            </Link>
          ) : (
            <div>
              <BrandLogo variant="dark" size="md" href="/dashboard" />
              <p className="mt-2 text-[11px] font-medium uppercase tracking-widest text-zinc-400">
                Admin Console
              </p>
            </div>
          )}

          {onToggleCollapse && !collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white lg:inline-flex"
            >
              <ChevronsLeft className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {onToggleCollapse && collapsed ? (
          <div className="hidden justify-center lg:flex">
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ChevronsRight className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        <nav aria-label="Admin navigation" className="space-y-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard" || pathname === "/"
                : pathname === item.href ||
                  (item.href === "/shipments" &&
                    pathname.startsWith("/shipments/") &&
                    pathname !== "/shipments/create" &&
                    pathname !== "/shipments/new" &&
                    pathname !== "/shipments/update-status" &&
                    !pathname.endsWith("/update-status")) ||
                  (item.href === "/shipments/update-status" &&
                    pathname.endsWith("/update-status"));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                aria-label={item.label}
                className={cn(
                  "relative flex min-h-[42px] items-center rounded-xl text-sm font-medium transition-colors",
                  collapsed ? "justify-center px-2" : "gap-3 px-3 py-2.5",
                  isActive
                    ? "text-white"
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                )}
              >
                {isActive && !prefersReducedMotion ? (
                  <motion.span
                    layoutId="admin-sidebar-active"
                    className="absolute inset-0 rounded-xl bg-white/10"
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  />
                ) : isActive ? (
                  <span className="absolute inset-0 rounded-xl bg-white/10" />
                ) : null}
                <Icon
                  className={cn(
                    "relative z-10 h-4 w-4 shrink-0",
                    isActive ? "text-accent" : "text-zinc-400"
                  )}
                />
                {!collapsed ? (
                  <span className="relative z-10 truncate">{item.label}</span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 pt-4">
        <button
          type="button"
          onClick={onLogout}
          disabled={isLoggingOut}
          title={collapsed ? "Logout" : undefined}
          aria-label="Logout"
          className={cn(
            "flex min-h-[42px] w-full cursor-pointer items-center rounded-xl text-sm font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-white disabled:opacity-50",
            collapsed ? "justify-center px-2" : "gap-3 px-3 py-2.5"
          )}
        >
          <LogOut className="h-4 w-4 shrink-0 text-accent" />
          {!collapsed ? (
            <span>{isLoggingOut ? "Signing out..." : "Logout"}</span>
          ) : null}
        </button>
      </div>
    </div>
  );
}
