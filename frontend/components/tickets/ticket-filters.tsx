"use client";

import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { CATEGORIES, CATEGORY_LABEL, PRIORITIES, PRIORITY_LABEL, STATUSES, STATUS_LABEL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Category, Priority, Status } from "@/types/ticket";

const ALL = "all";

interface Props {
  search: string;
  onSearch: (value: string) => void;
  status?: Status;
  priority?: Priority;
  category?: Category;
  onChange: (patch: { status?: Status; priority?: Priority; category?: Category }) => void;
  onClear: () => void;
  hasFilters: boolean;
}

interface FilterSelectProps<T extends string> {
  label: string;
  value: T | undefined;
  options: readonly T[];
  labels: Record<T, string>;
  onValueChange: (value: T | undefined) => void;
}

function FilterSelect<T extends string>({ label, value, options, labels, onValueChange }: FilterSelectProps<T>) {
  return (
    <Select
      value={value ?? ALL}
      onValueChange={(v) => onValueChange(v === ALL ? undefined : options.find((o) => o === v))}
    >
      <SelectTrigger
        aria-label={`Filter by ${label.toLowerCase()}`}
        className={cn(
          "shrink-0 gap-1.5 rounded-full pl-3.5 pr-3",
          value && "border-primary/40 bg-accent font-medium text-accent-foreground",
        )}
      >
        {value ? (
          <span>
            <span className="font-normal opacity-70">{label}: </span>
            {labels[value]}
          </span>
        ) : (
          <span className="text-muted-foreground">{label}</span>
        )}
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>All {label.toLowerCase()}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {labels[o]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Pressing "/" anywhere outside a field jumps to search. */
function useSlashFocus(ref: React.RefObject<HTMLInputElement>) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      e.preventDefault();
      ref.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ref]);
}

export function TicketFilters({ search, onSearch, status, priority, category, onChange, onClear, hasFilters }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  useSlashFocus(inputRef);

  const statusTabs: { value: Status | undefined; label: string }[] = [
    { value: undefined, label: "All" },
    ...STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] })),
  ];

  return (
    <div className="space-y-3">
      <div role="search" className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          ref={inputRef}
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search subject or description"
          aria-label="Search tickets"
          aria-keyshortcuts="/"
          className="pl-10 pr-10 shadow-sm"
        />
        {!search && (
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden h-5 -translate-y-1/2 items-center rounded border bg-muted px-1.5 font-sans text-[11px] text-muted-foreground lg:flex">
            /
          </kbd>
        )}
      </div>

      <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 scrollbar-none lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0">
        <div role="radiogroup" aria-label="Status" className="flex shrink-0 gap-0.5 rounded-full bg-muted p-1">
          {statusTabs.map((t) => {
            const active = status === t.value;
            return (
              <button
                key={t.label}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChange({ status: t.value })}
                className={cn(
                  "h-9 rounded-full px-3.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-8",
                  active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        <FilterSelect label="Priority" value={priority} options={PRIORITIES} labels={PRIORITY_LABEL} onValueChange={(v) => onChange({ priority: v })} />
        <FilterSelect label="Category" value={category} options={CATEGORIES} labels={CATEGORY_LABEL} onValueChange={(v) => onChange({ category: v })} />
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={onClear} className="shrink-0">
            <X aria-hidden /> Clear
          </Button>
        )}
      </div>
    </div>
  );
}
