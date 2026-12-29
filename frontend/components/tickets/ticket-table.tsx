"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, relativeTime } from "@/lib/utils";
import type { Ticket } from "@/types/ticket";
import { PriorityRail, StatusBadge, TicketCategory, TicketPriority } from "@/components/tickets/badges";

export type SortKey = "subject" | "category" | "priority" | "status" | "created_at";
export type SortDir = "asc" | "desc";

const COLUMNS: { key: SortKey; label: string; className?: string }[] = [
  { key: "subject", label: "Ticket", className: "pl-5" },
  { key: "category", label: "Category" },
  { key: "priority", label: "Priority" },
  { key: "status", label: "Status" },
  { key: "created_at", label: "Created", className: "text-right" },
];

interface Props {
  tickets: Ticket[];
  sort?: SortKey;
  dir: SortDir;
  onSort: (key: SortKey) => void;
}

export function TicketTable({ tickets, sort, dir, onSort }: Props) {
  const router = useRouter();
  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-soft">
      <table className="w-full text-sm">
        <caption className="sr-only">Support tickets. Column headers are buttons that sort the current page.</caption>
        <thead>
          <tr className="border-b bg-muted/40 text-left text-xs text-muted-foreground">
            {COLUMNS.map((c) => {
              const active = sort === c.key;
              const Icon = !active ? ChevronsUpDown : dir === "asc" ? ArrowUp : ArrowDown;
              return (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}
                  className={cn("px-4 py-0.5 font-medium", c.className)}
                >
                  <button
                    type="button"
                    onClick={() => onSort(c.key)}
                    className={cn(
                      "-mx-2 inline-flex h-10 items-center gap-1.5 rounded-lg px-2 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active && "text-foreground",
                    )}
                  >
                    {c.label}
                    <Icon className={cn("size-3.5", !active && "opacity-40")} aria-hidden />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y">
          {tickets.map((t) => (
            <tr
              key={t.id}
              onClick={() => router.push(`/tickets/${t.id}`)}
              className="group cursor-pointer transition-colors duration-150 hover:bg-accent/40"
            >
              <td className="relative max-w-[28rem] py-3 pl-5 pr-4">
                <PriorityRail ticket={t} />
                <div className="flex items-center gap-3">
                  <Avatar email={t.customer_email} className="size-8" />
                  <div className="min-w-0">
                    <Link
                      href={`/tickets/${t.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="block truncate rounded font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {t.subject}
                    </Link>
                    {t.triage_status === "pending" ? (
                      <Skeleton className="mt-1.5 h-3.5 w-64 max-w-full" />
                    ) : (
                      <p className="truncate text-muted-foreground">{t.summary ?? t.customer_email}</p>
                    )}
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <TicketCategory ticket={t} />
              </td>
              <td className="px-4 py-3">
                <TicketPriority ticket={t} />
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={t.status} />
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-muted-foreground">
                <time dateTime={t.created_at}>{relativeTime(t.created_at)}</time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
