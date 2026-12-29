import {
  AlertTriangle,
  Bug,
  CheckCircle2,
  Circle,
  CircleDashed,
  CircleHelp,
  CreditCard,
  Lightbulb,
  Sparkles,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { CATEGORY_LABEL, PRIORITY_LABEL, PRIORITY_RANK, STATUS_LABEL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Category, Priority, Status, Ticket } from "@/types/ticket";

const pill =
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-[3px] text-xs font-medium ring-1 ring-inset";

/* Full class names are listed so Tailwind can see them. */
const PRIORITY_STYLE: Record<Priority, string> = {
  low: "bg-priority-low/10 text-priority-low ring-priority-low/20",
  medium: "bg-priority-medium/10 text-priority-medium ring-priority-medium/20",
  high: "bg-priority-high/10 text-priority-high ring-priority-high/25",
  urgent: "bg-priority-urgent/10 text-priority-urgent ring-priority-urgent/25",
};

export const PRIORITY_RAIL: Record<Priority, string> = {
  low: "bg-priority-low/60",
  medium: "bg-priority-medium",
  high: "bg-priority-high",
  urgent: "bg-priority-urgent",
};

const PRIORITY_BAR: Record<Priority, string> = {
  low: "bg-priority-low",
  medium: "bg-priority-medium",
  high: "bg-priority-high",
  urgent: "bg-priority-urgent",
};

const CATEGORY_STYLE: Record<Category, string> = {
  billing: "bg-cat-billing/10 text-cat-billing ring-cat-billing/20",
  bug: "bg-cat-bug/10 text-cat-bug ring-cat-bug/20",
  feature_request: "bg-cat-feature_request/10 text-cat-feature_request ring-cat-feature_request/20",
  account: "bg-cat-account/10 text-cat-account ring-cat-account/20",
  other: "bg-cat-other/10 text-cat-other ring-cat-other/20",
};

export const CATEGORY_ICON: Record<Category, LucideIcon> = {
  billing: CreditCard,
  bug: Bug,
  feature_request: Lightbulb,
  account: UserRound,
  other: CircleHelp,
};

export function PriorityBadge({ priority, className }: { priority: Priority; className?: string }) {
  return (
    <span className={cn(pill, PRIORITY_STYLE[priority], className)}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {PRIORITY_LABEL[priority]}
    </span>
  );
}

/** Four-step signal meter: the more urgent, the more bars are lit. */
export function PriorityMeter({ priority, className }: { priority: Priority; className?: string }) {
  const lit = PRIORITY_RANK[priority] + 1;
  return (
    <span aria-hidden className={cn("flex h-5 items-end gap-[3px]", className)}>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          style={{ height: `${40 + i * 20}%` }}
          className={cn("w-1.5 rounded-sm", i < lit ? PRIORITY_BAR[priority] : "bg-muted-foreground/20")}
        />
      ))}
    </span>
  );
}

export function CategoryBadge({ category, className }: { category: Category; className?: string }) {
  const Icon = CATEGORY_ICON[category];
  return (
    <span className={cn(pill, CATEGORY_STYLE[category], className)}>
      <Icon className="size-3.5" aria-hidden />
      {CATEGORY_LABEL[category]}
    </span>
  );
}

const STATUS_ICON: Record<Status, LucideIcon> = { open: Circle, in_progress: CircleDashed, resolved: CheckCircle2 };

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const Icon = STATUS_ICON[status];
  return (
    <span className={cn(pill, "bg-card text-muted-foreground ring-border", status === "resolved" && "text-foreground", className)}>
      <Icon className={cn("size-3.5", status === "resolved" && "text-primary")} aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  );
}

/** Shimmering placeholder shown while triage is pending. */
export function ShimmerPill({ label, className }: { label?: string; className?: string }) {
  return (
    <span className={cn(pill, "relative overflow-hidden bg-muted text-muted-foreground ring-transparent", !label && "w-16", className)}>
      <span
        aria-hidden
        className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-foreground/10 to-transparent"
      />
      {label ? (
        <>
          <Sparkles className="size-3.5 text-primary" aria-hidden />
          {label}
        </>
      ) : (
        <span className="invisible">&nbsp;</span>
      )}
    </span>
  );
}

const failedPill = cn(pill, "bg-destructive/10 text-destructive ring-destructive/20");

export function TicketCategory({ ticket }: { ticket: Pick<Ticket, "category" | "triage_status"> }) {
  if (ticket.triage_status === "pending") return <ShimmerPill label="AI is analyzing…" />;
  if (ticket.triage_status === "failed")
    return (
      <span className={failedPill}>
        <AlertTriangle className="size-3.5" aria-hidden />
        Triage failed
      </span>
    );
  return ticket.category ? (
    <CategoryBadge category={ticket.category} className="animate-pop" />
  ) : (
    <span className="text-muted-foreground">—</span>
  );
}

export function TicketPriority({ ticket }: { ticket: Pick<Ticket, "priority" | "triage_status"> }) {
  if (ticket.triage_status === "pending") return <ShimmerPill />;
  return ticket.priority ? (
    <PriorityBadge priority={ticket.priority} className="animate-pop" />
  ) : (
    <span className="text-muted-foreground">—</span>
  );
}

/** 3px edge that carries a ticket's priority at a glance. Shimmers while triage is pending. */
export function PriorityRail({ ticket, className }: { ticket: Pick<Ticket, "priority" | "triage_status" | "status">; className?: string }) {
  const pending = ticket.triage_status === "pending";
  return (
    <span
      aria-hidden
      className={cn(
        "absolute inset-y-0 left-0 w-[3px] overflow-hidden",
        pending ? "bg-muted" : ticket.priority ? PRIORITY_RAIL[ticket.priority] : "bg-transparent",
        ticket.status === "resolved" && "opacity-40",
        className,
      )}
    >
      {pending && (
        <span className="absolute inset-0 animate-pulse bg-primary/40" />
      )}
    </span>
  );
}
