import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Admin } from "../types";
import { IconButton } from "./Button";

export type ViewKey = "dashboard" | "directory" | "departments" | "settings";

export interface Navigation {
  view: ViewKey;
  params?: Record<string, string>;
}

const NAV_ITEMS: { key: ViewKey; label: string; icon: ReactNode }[] = [
  {
    key: "dashboard",
    label: "Dashboard",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="size-[18px]" aria-hidden>
        <rect x="3" y="3" width="6" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="3" width="6" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="3" y="13" width="6" height="4" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="10" width="6" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    key: "directory",
    label: "Employees",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="size-[18px]" aria-hidden>
        <circle cx="7" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
        <path d="M2.5 16.5c.7-2.6 2.4-4 4.5-4s3.8 1.4 4.5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M13 5.2a3 3 0 0 1 0 5.6M14.5 12.7c1.6.5 2.6 1.8 3 3.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    key: "departments",
    label: "Departments",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="size-[18px]" aria-hidden>
        <rect x="3" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="3" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="3" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="11" y="11" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    key: "settings",
    label: "Settings",
    icon: (
      <svg viewBox="0 0 20 20" fill="none" className="size-[18px]" aria-hidden>
        <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M10 3v2M10 15v2M3 10h2M15 10h2M5.1 5.1l1.4 1.4M13.5 13.5l1.4 1.4M14.9 5.1l-1.4 1.4M6.5 13.5l-1.4 1.4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

interface SidebarProps {
  admin: Admin | null;
  current: ViewKey;
  onNavigate: (view: ViewKey) => void;
  onLogout: () => void;
  loggingOut: boolean;
}

function SidebarBody({ admin, current, onNavigate, onLogout, loggingOut }: SidebarProps) {
  return (
    <div className="flex h-full flex-col bg-ink-950 text-ivory">
      <div className="px-6 pt-8 pb-6">
        <p className="font-display text-2xl font-semibold tracking-wide">FOLIO</p>
        <p className="mt-1 text-[11px] tracking-[0.3em] text-ivory/50 uppercase">Employee Management</p>
      </div>

      <nav className="flex-1 px-3" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const active = current === item.key;
          return (
            <button
              key={item.key}
              onClick={() => onNavigate(item.key)}
              aria-current={active ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                active ? "bg-ivory/10 text-ivory" : "text-ivory/60 hover:bg-ivory/5 hover:text-ivory"
              }`}
            >
              <span className={active ? "text-accent-400" : "text-ivory/50"}>{item.icon}</span>
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-ivory/10 px-6 py-5">
        <p className="truncate text-sm font-medium">{admin?.full_name ?? "Administrator"}</p>
        <p className="mt-0.5 truncate text-xs text-ivory/50">{admin?.email}</p>
        <button
          onClick={onLogout}
          disabled={loggingOut}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-ivory/20 px-4 py-2 text-sm font-medium text-ivory/80 transition-colors hover:border-accent-400 hover:text-accent-400 disabled:opacity-60"
        >
          <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden>
            <path d="M8 17H5.5A1.5 1.5 0 0 1 4 15.5v-11A1.5 1.5 0 0 1 5.5 3H8M13 13l3-3-3-3M16 10H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {loggingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </div>
  );
}

interface AppLayoutProps extends SidebarProps {
  children: ReactNode;
}

export function AppLayout({ children, ...sidebarProps }: AppLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setDrawerOpen(false);
  }, [sidebarProps.current]);

  return (
    <div className="flex min-h-screen bg-ivory">
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="fixed inset-y-0 left-0 w-64">
          <SidebarBody {...sidebarProps} />
        </div>
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/50" onClick={() => setDrawerOpen(false)} />
          <div className="folio-fade-up absolute inset-y-0 left-0 w-72">
            <SidebarBody {...sidebarProps} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-ivory/90 px-4 py-3 backdrop-blur lg:hidden">
          <IconButton label="Open menu" onClick={() => setDrawerOpen(true)}>
            <svg viewBox="0 0 20 20" fill="none" className="size-5" aria-hidden>
              <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </IconButton>
          <p className="font-display text-lg font-semibold tracking-wide">FOLIO</p>
          <span className="w-9" aria-hidden />
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 lg:px-10 lg:py-12">{children}</main>
      </div>
    </div>
  );
}
