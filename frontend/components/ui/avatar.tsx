import { cn } from "@/lib/utils";

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function initials(email: string): string {
  const parts = (email.split("@")[0] ?? "?").split(/[._\-+]+/).filter(Boolean);
  const a = parts[0]?.[0] ?? "?";
  const b = parts[1]?.[0] ?? "";
  return (a + b).toUpperCase();
}

/** Deterministic tinted initials for a customer. Colour is derived from the email, so it's stable. */
export function Avatar({ email, className }: { email: string; className?: string }) {
  const hue = hash(email.toLowerCase()) % 360;
  return (
    <span
      aria-hidden
      className={cn("flex size-9 shrink-0 select-none items-center justify-center rounded-full text-xs font-semibold", className)}
      style={{
        background: `hsl(${hue} 70% 50% / 0.15)`,
        color: `hsl(${hue} 55% var(--avatar-l))`,
      }}
    >
      {initials(email)}
    </span>
  );
}
