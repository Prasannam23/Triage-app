"use client";

import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Flame, Inbox, Timer, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardSkeleton, TicketListSkeleton } from "@/components/skeletons";
import { EmptyState, ErrorState } from "@/components/state";
import { ChartsLazy } from "@/components/dashboard/charts-lazy";
import { TicketRow } from "@/components/tickets/ticket-card";
import { getErrorMessage } from "@/lib/api";
import { cn, formatDuration } from "@/lib/utils";
import { useStats, useTickets } from "@/hooks/use-tickets";

interface StatProps {
  label: string;
  value: string;
  icon: LucideIcon;
  href?: string;
  tone?: "urgent" | "primary";
  hot?: boolean;
}

function StatCard({ label, value, icon: Icon, href, tone, hot }: StatProps) {
  const body = (
    <Card
      className={cn(
        "relative h-full overflow-hidden p-4 transition-colors duration-150",
        href && "group-hover:bg-accent/30",
        hot && "border-priority-urgent/30 bg-priority-urgent/[0.04]",
      )}
    >
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span
          className={cn(
            "flex size-7 items-center justify-center rounded-lg bg-muted",
            tone === "urgent" && "bg-priority-urgent/10 text-priority-urgent",
            tone === "primary" && "bg-accent text-accent-foreground",
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>
        {label}
        {href && <ArrowUpRight className="ml-auto size-4 opacity-0 transition-opacity group-hover:opacity-60" aria-hidden />}
      </div>
      <p className={cn("mt-3 text-[34px] font-semibold leading-none tracking-tight tabular-nums", hot && "text-priority-urgent")}>{value}</p>
    </Card>
  );
  return href ? (
    <Link href={href} className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
      {body}
    </Link>
  ) : (
    body
  );
}

function ListCard({ title, action, children }: { title: string; action?: { label: string; href: string }; children: React.ReactNode }) {
  return (
    <section aria-label={title}>
      <div className="mb-2.5 flex items-center justify-between">
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        {action && (
          <Button asChild variant="ghost" size="sm" className="-mr-2">
            <Link href={action.href}>{action.label}</Link>
          </Button>
        )}
      </div>
      <Card className="divide-y overflow-hidden">{children}</Card>
    </section>
  );
}

const RECENT = { page: 1, page_size: 5 } as const;
const URGENT = { priority: "urgent", status: "open", page: 1, page_size: 3 } as const;

export function DashboardView() {
  const stats = useStats();
  const recent = useTickets(RECENT);
  const urgent = useTickets(URGENT);

  if (stats.isPending) return <DashboardSkeleton />;
  if (stats.isError) return <ErrorState message={getErrorMessage(stats.error)} onRetry={() => void stats.refetch()} />;

  const s = stats.data;
  const urgentItems = urgent.data?.items ?? [];

  return (
    <div className="space-y-7">
      <section aria-label="Summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total open" value={String(s.open)} icon={Inbox} href="/tickets?status=open" />
        <StatCard label="Urgent" value={String(s.urgent)} icon={Flame} tone="urgent" hot={s.urgent > 0} href="/tickets?priority=urgent" />
        <StatCard label="Resolved today" value={String(s.resolved_today)} icon={CheckCircle2} tone="primary" href="/tickets?status=resolved" />
        <StatCard label="Avg. triage time" value={formatDuration(s.avg_triage_seconds)} icon={Timer} />
      </section>

      {urgentItems.length > 0 && (
        <ListCard title="Needs attention" action={{ label: "See all urgent", href: "/tickets?priority=urgent&status=open" }}>
          {urgentItems.map((t) => (
            <TicketRow key={t.id} ticket={t} />
          ))}
        </ListCard>
      )}

      {s.total === 0 ? (
        <Card>
          <EmptyState
            title="No tickets yet"
            description="Create your first ticket and the AI will sort it by category and priority."
            action={{ label: "Create ticket", href: "/tickets/new" }}
          />
        </Card>
      ) : (
        <ChartsLazy stats={s} />
      )}

      <ListCard title="Recent tickets" action={{ label: "View all", href: "/tickets" }}>
        {recent.isPending ? (
          <div className="p-3"><TicketListSkeleton count={3} /></div>
        ) : recent.isError ? (
          <ErrorState message={getErrorMessage(recent.error)} onRetry={() => void recent.refetch()} className="py-8" />
        ) : recent.data.items.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">Nothing here yet.</p>
        ) : (
          recent.data.items.map((t) => <TicketRow key={t.id} ticket={t} />)
        )}
      </ListCard>
    </div>
  );
}
