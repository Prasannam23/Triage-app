import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, relativeTime } from "@/lib/utils";
import type { Ticket } from "@/types/ticket";
import { PriorityRail, StatusBadge, TicketCategory, TicketPriority } from "@/components/tickets/badges";

const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function Summary({ ticket, lines = 2 }: { ticket: Ticket; lines?: 1 | 2 }) {
  if (ticket.triage_status === "pending")
    return (
      <div className="space-y-1.5" aria-hidden>
        <Skeleton className="h-3.5 w-full" />
        {lines === 2 && <Skeleton className="h-3.5 w-2/3" />}
      </div>
    );
  return (
    <p className={cn("text-sm text-foreground/75", lines === 2 ? "line-clamp-2" : "line-clamp-1")}>
      {ticket.summary ?? (ticket.triage_status === "failed" ? "No summary: triage failed." : ticket.body)}
    </p>
  );
}

/** Mobile list item. The whole card is one link; the left rail shows priority. */
export function TicketCard({ ticket }: { ticket: Ticket }) {
  const urgent = ticket.priority === "urgent" && ticket.status !== "resolved";
  return (
    <Link href={`/tickets/${ticket.id}`} className={cn("block rounded-xl", focus)}>
      <article
        className={cn(
          "relative overflow-hidden rounded-xl border bg-card py-3.5 pl-5 pr-4 shadow-soft transition-colors duration-150 active:bg-accent/50",
          urgent && "border-priority-urgent/30",
          ticket.status === "resolved" && "bg-card/70",
        )}
      >
        <PriorityRail ticket={ticket} />
        <div className="flex items-center gap-3">
          <Avatar email={ticket.customer_email} />
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[15px] font-medium leading-snug">{ticket.subject}</h3>
            <p className="truncate text-xs text-muted-foreground">{ticket.customer_email}</p>
          </div>
          <time dateTime={ticket.created_at} className="shrink-0 self-start text-xs tabular-nums text-muted-foreground">
            {relativeTime(ticket.created_at)}
          </time>
        </div>
        <div className="mt-3">
          <Summary ticket={ticket} />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <TicketCategory ticket={ticket} />
          <TicketPriority ticket={ticket} />
          <StatusBadge status={ticket.status} className="ml-auto" />
        </div>
      </article>
    </Link>
  );
}

/** Compact row for dashboard lists. Rows share one container and are divided by hairlines. */
export function TicketRow({ ticket }: { ticket: Ticket }) {
  return (
    <Link
      href={`/tickets/${ticket.id}`}
      className={cn(
        "relative flex items-center gap-3 py-3 pl-5 pr-4 transition-colors duration-150 hover:bg-accent/40 active:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
      )}
    >
      <PriorityRail ticket={ticket} />
      <Avatar email={ticket.customer_email} className="hidden size-8 sm:flex" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{ticket.subject}</p>
        <div className="mt-0.5">
          <Summary ticket={ticket} lines={1} />
        </div>
      </div>
      <div className="hidden shrink-0 items-center gap-1.5 md:flex">
        <TicketCategory ticket={ticket} />
        <TicketPriority ticket={ticket} />
      </div>
      <time dateTime={ticket.created_at} className="w-14 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
        {relativeTime(ticket.created_at)}
      </time>
    </Link>
  );
}
