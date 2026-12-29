"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/state";
import { TicketListSkeleton } from "@/components/skeletons";
import { TicketCard } from "@/components/tickets/ticket-card";
import { TicketFilters } from "@/components/tickets/ticket-filters";
import { TicketTable, type SortDir, type SortKey } from "@/components/tickets/ticket-table";
import { getErrorMessage } from "@/lib/api";
import { CATEGORIES, PAGE_SIZE, PRIORITIES, PRIORITY_RANK, STATUSES } from "@/lib/constants";
import { useDebounce } from "@/hooks/use-debounce";
import { usePullToRefresh } from "@/hooks/use-pull-to-refresh";
import { useTickets } from "@/hooks/use-tickets";
import type { Category, Priority, Status, Ticket, TicketFilters as Filters } from "@/types/ticket";

const SORT_KEYS: readonly SortKey[] = ["subject", "category", "priority", "status", "created_at"];

function pick<T extends string>(value: string | null, list: readonly T[]): T | undefined {
  return list.find((x) => x === value);
}

function sortTickets(items: Ticket[], key: SortKey | undefined, dir: SortDir): Ticket[] {
  if (!key) return items;
  const value = (t: Ticket): string | number | null => {
    switch (key) {
      case "priority":
        return t.priority ? PRIORITY_RANK[t.priority] : null;
      case "created_at":
        return Date.parse(t.created_at);
      case "subject":
        return t.subject.toLowerCase();
      default:
        return t[key];
    }
  };
  const sign = dir === "asc" ? 1 : -1;
  return [...items].sort((a, b) => {
    const [x, y] = [value(a), value(b)];
    if (x === y) return 0;
    if (x === null) return 1; // nulls last
    if (y === null) return -1;
    return (x < y ? -1 : 1) * sign;
  });
}

export function TicketsView() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const status: Status | undefined = pick(params.get("status"), STATUSES);
  const priority: Priority | undefined = pick(params.get("priority"), PRIORITIES);
  const category: Category | undefined = pick(params.get("category"), CATEGORIES);
  const urlSearch = params.get("search") ?? "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const sort = pick(params.get("sort"), SORT_KEYS);
  const dir: SortDir = params.get("dir") === "asc" ? "asc" : "desc";

  const setParams = (patch: Record<string, string | undefined>, resetPage = true) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (resetPage) next.delete("page");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  /* Debounced search → URL. lastPushed stops the URL echo from overwriting in-flight typing. */
  const [searchInput, setSearchInput] = useState(urlSearch);
  const debounced = useDebounce(searchInput.trim(), 300);
  const lastPushed = useRef(urlSearch);
  useEffect(() => {
    if (debounced !== lastPushed.current) {
      lastPushed.current = debounced;
      setParams({ search: debounced || undefined });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);
  useEffect(() => {
    if (urlSearch !== lastPushed.current) {
      lastPushed.current = urlSearch;
      setSearchInput(urlSearch);
    }
  }, [urlSearch]);

  const filters: Filters = { status, priority, category, search: urlSearch || undefined, page, page_size: PAGE_SIZE };
  const query = useTickets(filters);
  const { pull, refreshing, threshold } = usePullToRefresh(() => query.refetch());

  const hasFilters = Boolean(status || priority || category || urlSearch);
  const items = useMemo(() => sortTickets(query.data?.items ?? [], sort, dir), [query.data, sort, dir]);
  const totalPages = query.data ? Math.max(1, Math.ceil(query.data.total / query.data.page_size)) : 1;

  const onSort = (key: SortKey) =>
    setParams(
      sort === key ? { sort: key, dir: dir === "asc" ? "desc" : "asc" } : { sort: key, dir: "asc" },
      false,
    );

  const clearAll = () => {
    setSearchInput("");
    lastPushed.current = "";
    router.replace(pathname, { scroll: false });
  };

  return (
    <div className="space-y-4">
      {(pull > 0 || refreshing) && (
        <div
          className="pointer-events-none fixed inset-x-0 top-[env(safe-area-inset-top)] z-40 flex justify-center lg:hidden"
          style={{ transform: `translateY(${refreshing ? 12 : Math.max(0, pull - 28)}px)` }}
        >
          <div className="flex size-9 items-center justify-center rounded-full border bg-card shadow-soft">
            <Loader2
              className={`size-4 text-primary ${refreshing ? "animate-spin" : ""}`}
              style={refreshing ? undefined : { transform: `rotate(${(pull / threshold) * 270}deg)` }}
              aria-hidden
            />
            <span className="sr-only">{refreshing ? "Refreshing" : "Pull to refresh"}</span>
          </div>
        </div>
      )}

      <TicketFilters
        search={searchInput}
        onSearch={setSearchInput}
        status={status}
        priority={priority}
        category={category}
        onChange={(patch) =>
          setParams({
            ...("status" in patch && { status: patch.status }),
            ...("priority" in patch && { priority: patch.priority }),
            ...("category" in patch && { category: patch.category }),
          })
        }
        onClear={clearAll}
        hasFilters={hasFilters}
      />

      {query.isPending ? (
        <TicketListSkeleton />
      ) : query.isError && !query.data ? (
        <ErrorState message={getErrorMessage(query.error)} onRetry={() => void query.refetch()} />
      ) : items.length === 0 ? (
        hasFilters ? (
          <EmptyState
            title="No tickets match"
            description="Try a different search or clear the filters."
            action={{ label: "Clear filters", onClick: clearAll }}
          />
        ) : (
          <EmptyState
            title="No tickets yet"
            description="Create a ticket and the AI will categorise and prioritise it."
            action={{ label: "Create ticket", href: "/tickets/new" }}
          />
        )
      ) : (
        <>
          <p className="text-sm tabular-nums text-muted-foreground" aria-live="polite">
            {query.data?.total.toLocaleString()} {query.data?.total === 1 ? "ticket" : "tickets"}
          </p>
          <div className={`space-y-3 lg:hidden ${query.isPlaceholderData ? "opacity-60" : ""}`}>
            {items.map((t) => (
              <TicketCard key={t.id} ticket={t} />
            ))}
          </div>
          <div className={`hidden lg:block ${query.isPlaceholderData ? "opacity-60" : ""}`}>
            <TicketTable tickets={items} sort={sort} dir={dir} onSort={onSort} />
          </div>

          {totalPages > 1 && (
            <nav aria-label="Pagination" className="flex items-center justify-between gap-3 pt-2">
              <Button variant="outline" disabled={page <= 1} onClick={() => setParams({ page: String(page - 1) }, false)}>
                <ChevronLeft aria-hidden /> Previous
              </Button>
              <span className="text-sm tabular-nums text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              <Button variant="outline" disabled={page >= totalPages} onClick={() => setParams({ page: String(page + 1) }, false)}>
                Next <ChevronRight aria-hidden />
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
