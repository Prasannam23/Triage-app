"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Inbox,
  PlusCircle,
  Plus,
  Settings,
  Bell,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useOnline } from "@/hooks/use-online";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useStats } from "@/hooks/use-tickets";
import { ThemeToggle } from "@/components/layout/theme-toggle";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  match: (path: string) => boolean;
}

const NAV: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, match: (p) => p === "/" },
  {
    href: "/tickets",
    label: "Tickets",
    icon: Inbox,
    match: (p) => p.startsWith("/tickets") && p !== "/tickets/new",
  },
  { href: "/tickets/new", label: "New", icon: PlusCircle, match: (p) => p === "/tickets/new" },
  { href: "/alerts", label: "Alerts", icon: Bell, match: (p) => p === "/alerts" },
  { href: "/settings", label: "Settings", icon: Settings, match: (p) => p === "/settings" },
];

function UrgentCount({ collapsed }: { collapsed: boolean }) {
  const { data } = useStats();
  if (!data || data.urgent === 0) return null;
  return collapsed ? (
    <span className="absolute right-2 top-2 size-2 rounded-full bg-priority-urgent" aria-hidden />
  ) : (
    <span className="ml-auto rounded-full bg-priority-urgent/10 px-2 py-0.5 text-xs font-medium tabular-nums text-priority-urgent">
      <span className="sr-only">Urgent: </span>
      {data.urgent}
    </span>
  );
}

function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem("triage:sidebar") === "collapsed");
    } catch {
      /* storage unavailable */
    }
  }, []);

  const toggle = () => {
    setCollapsed((c) => {
      try {
        localStorage.setItem("triage:sidebar", c ? "open" : "collapsed");
      } catch {
        /* storage unavailable */
      }
      return !c;
    });
  };

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-card/60 px-3 py-4 transition-[width] duration-200 lg:flex",
        collapsed ? "w-[68px]" : "w-60",
      )}
    >
      <Link
        href="/"
        className="mb-6 flex items-center gap-2.5 rounded-xl px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Image src="/icons/icon-192.png" alt="" width={32} height={32} className="size-8 rounded-[9px] shadow-sm" priority />
        {!collapsed && <span className="text-base font-semibold tracking-tight">Triage</span>}
      </Link>

      <Button asChild className={cn("mb-4 justify-between", collapsed && "justify-center px-0")}>
        <Link href="/tickets/new" aria-keyshortcuts="c" title={collapsed ? "New ticket" : undefined}>
          <span className="flex items-center gap-2">
            <Plus aria-hidden />
            {collapsed ? <span className="sr-only">New ticket</span> : "New ticket"}
          </span>
          {!collapsed && <kbd className="rounded bg-primary-foreground/20 px-1.5 font-sans text-[11px]">C</kbd>}
        </Link>
      </Button>

      <nav aria-label="Main" className="flex flex-1 flex-col gap-0.5">
        {NAV.filter((n) => n.href !== "/tickets/new").map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          const text = label;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              title={collapsed ? text : undefined}
              className={cn(
                "relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                collapsed && "justify-center px-0",
              )}
            >
              <Icon className="size-[18px] shrink-0" aria-hidden />
              {collapsed ? <span className="sr-only">{text}</span> : text}
              {href === "/tickets" && <UrgentCount collapsed={collapsed} />}
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={toggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className={cn(
          "flex h-10 items-center gap-3 rounded-xl px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          collapsed && "justify-center px-0",
        )}
      >
        {collapsed ? <PanelLeftOpen className="size-[18px]" aria-hidden /> : <PanelLeftClose className="size-[18px]" aria-hidden />}
        {!collapsed && "Collapse"}
      </button>
    </aside>
  );
}

function Topbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const hasOwnSearch = pathname === "/tickets";
  useEffect(() => {
    if (hasOwnSearch) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      e.preventDefault();
      ref.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hasOwnSearch]);
  return (
    <header className="sticky top-0 z-30 hidden h-14 items-center gap-4 border-b bg-background/80 px-8 backdrop-blur-md lg:flex">
      {!hasOwnSearch && <form
        role="search"
        className="relative max-w-md flex-1"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(q.trim() ? `/tickets?search=${encodeURIComponent(q.trim())}` : "/tickets");
        }}
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          ref={ref}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search tickets"
          aria-label="Search tickets"
          aria-keyshortcuts="/"
          className="h-10 bg-muted/60 pl-9 pr-9 shadow-none"
        />
        {!q && (
          <kbd className="pointer-events-none absolute right-3 top-1/2 flex h-5 -translate-y-1/2 items-center rounded border bg-card px-1.5 font-sans text-[11px] text-muted-foreground">
            /
          </kbd>
        )}
      </form>}
      <div className="ml-auto">
        <ThemeToggle />
      </div>
    </header>
  );
}

function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/90 pb-safe backdrop-blur-xl lg:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {NAV.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  active ? "text-accent-foreground" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-200",
                    active && "bg-accent",
                  )}
                >
                  <Icon className="size-[22px]" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Fab() {
  const pathname = usePathname();
  if (pathname !== "/" && pathname !== "/tickets") return null;
  return (
    <Link
      href="/tickets/new"
      aria-label="New ticket"
      className="fixed right-4 z-40 flex size-14 animate-fade-in items-center justify-center rounded-full bg-primary text-primary-foreground shadow-key ring-4 ring-background/70 transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background bottom-[calc(5rem+env(safe-area-inset-bottom))] lg:hidden"
    >
      <Plus className="size-6" aria-hidden />
    </Link>
  );
}

function OfflineBanner() {
  const online = useOnline();
  if (online) return null;
  return (
    <div
      role="status"
      className="flex animate-fade-in items-center justify-center gap-2 bg-foreground px-4 py-2 text-sm font-medium text-background"
    >
      <WifiOff className="size-4" aria-hidden />
      You&apos;re offline. Showing saved data.
    </div>
  );
}

function useNewTicketShortcut() {
  const router = useRouter();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "c" || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (document.querySelector('[role="dialog"],[role="alertdialog"]')) return;
      router.push("/tickets/new");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  useNewTicketShortcut();
  return (
    <div className="min-h-dvh lg:flex">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-card focus:px-4 focus:py-2 focus:shadow-soft"
      >
        Skip to content
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="pt-safe">
          <OfflineBanner />
        </div>
        <Topbar />
        <main
          id="main"
          className="flex-1 px-[max(1rem,env(safe-area-inset-left))] pb-[calc(6rem+env(safe-area-inset-bottom))] pt-[calc(1rem+env(safe-area-inset-top))] lg:px-8 lg:pb-10 lg:pt-6"
        >
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
      <BottomNav />
      <Fab />
    </div>
  );
}
