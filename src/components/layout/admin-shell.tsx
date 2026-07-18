"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Trophy,
  Users,
  Medal,
  Settings,
  Goal,
} from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Início", icon: LayoutDashboard },
  { href: "/tournaments", label: "Campeonatos", icon: Trophy },
  { href: "/players", label: "Jogadores", icon: Users },
  { href: "/ranking", label: "Ranking", icon: Medal },
  { href: "/settings", label: "Config", icon: Settings },
];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-dvh pitch-bg text-[var(--cream)]">
      <div className="pointer-events-none fixed inset-0 pitch-lines opacity-40" />

      {/* Top bar — brand only on mobile; full nav on desktop */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[var(--pitch-deep)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 md:h-16 md:px-6">
          <Link href="/dashboard" className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--accent)] text-[var(--pitch-deep)] md:h-10 md:w-10">
              <Goal className="h-4 w-4 md:h-5 md:w-5" />
            </span>
            <div className="min-w-0">
              <p className="font-[family-name:var(--font-display)] text-xl leading-none tracking-wide md:text-2xl">
                CAMP
              </p>
              <p className="truncate text-[9px] uppercase tracking-[0.18em] text-white/50 md:text-[10px] md:tracking-[0.22em]">
                Tournament Manager
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
            {links.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition",
                    active
                      ? "bg-white/10 text-[var(--accent)]"
                      : "text-white/65 hover:bg-white/5 hover:text-white",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-[calc(4.5rem+env(safe-area-inset-bottom))] pt-5 md:px-6 md:pb-10 md:pt-8">
        {children}
      </main>

      {/* Bottom tab bar — mobile only */}
      <nav
        aria-label="Navegação mobile"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[var(--pitch-deep)]/95 backdrop-blur-md md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {links.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    "flex h-16 flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition",
                    active ? "text-[var(--accent)]" : "text-white/45",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-lg transition",
                      active && "bg-[var(--accent)]/15",
                    )}
                  >
                    <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
                  </span>
                  <span className="truncate max-w-full leading-none">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
