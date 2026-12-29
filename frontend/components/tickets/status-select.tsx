"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STATUSES, STATUS_LABEL } from "@/lib/constants";
import type { Status } from "@/types/ticket";

export function StatusSelect({
  value,
  onChange,
  disabled,
}: {
  value: Status;
  onChange: (status: Status) => void;
  disabled?: boolean;
}) {
  return (
    <Select
      value={value}
      disabled={disabled}
      onValueChange={(v) => {
        const next = STATUSES.find((s) => s === v);
        if (next) onChange(next);
      }}
    >
      <SelectTrigger aria-label="Ticket status" className="w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUSES.map((s) => (
          <SelectItem key={s} value={s}>
            {STATUS_LABEL[s]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
