"use client";

import Link from "next/link";
import { AlertCircle, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function EmptyIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 140" fill="none" aria-hidden className={cn("h-32 w-auto", className)}>
      <ellipse cx="100" cy="128" rx="64" ry="7" className="fill-muted" />
      {/* back card */}
      <g transform="rotate(-5 100 70)">
        <rect x="46" y="30" width="108" height="64" rx="12" className="fill-card stroke-border" strokeWidth="2" />
        <rect x="46" y="30" width="5" height="64" rx="2.5" className="fill-priority-medium" />
        <rect x="64" y="46" width="52" height="6" rx="3" className="fill-muted" />
        <rect x="64" y="60" width="72" height="6" rx="3" className="fill-muted" />
      </g>
      {/* front card */}
      <g transform="rotate(3 100 80)">
        <rect x="42" y="52" width="116" height="68" rx="12" className="fill-card stroke-border" strokeWidth="2" />
        <rect x="42" y="52" width="5" height="68" rx="2.5" className="fill-priority-urgent" />
        <circle cx="68" cy="75" r="9" className="fill-accent" />
        <rect x="84" y="70" width="48" height="6" rx="3" className="fill-foreground/70" />
        <rect x="84" y="82" width="30" height="5" rx="2.5" className="fill-muted" />
        <rect x="58" y="98" width="40" height="12" rx="6" className="fill-priority-urgent/20" />
        <rect x="104" y="98" width="30" height="12" rx="6" className="fill-priority-medium/20" />
      </g>
      {/* sparkle */}
      <path d="M160 24l3.2 8.3 8.3 3.2-8.3 3.2L160 47l-3.2-8.3-8.3-3.2 8.3-3.2z" className="fill-primary" />
      <circle cx="38" cy="40" r="3" className="fill-primary/40" />
    </svg>
  );
}

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: { label: string; href?: string; onClick?: () => void };
  className?: string;
}

export function EmptyState({ title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex animate-fade-in flex-col items-center px-4 py-12 text-center", className)}>
      <EmptyIllustration />
      <h2 className="mt-4 text-base font-semibold">{title}</h2>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action &&
        (action.href ? (
          <Button asChild className="mt-5">
            <Link href={action.href}>{action.label}</Link>
          </Button>
        ) : (
          <Button className="mt-5" onClick={action.onClick}>
            {action.label}
          </Button>
        ))}
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({ title = "Something went wrong", message, onRetry, className }: ErrorStateProps) {
  return (
    <div role="alert" className={cn("flex animate-fade-in flex-col items-center px-4 py-12 text-center", className)}>
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertCircle className="size-6" aria-hidden />
      </div>
      <h2 className="mt-4 text-base font-semibold">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{message}</p>
      {onRetry && (
        <Button variant="outline" className="mt-5" onClick={onRetry}>
          <RotateCw aria-hidden /> Try again
        </Button>
      )}
    </div>
  );
}

/** Shared body for every route's error.tsx. */
export function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorState message={error.message || "An unexpected error occurred."} onRetry={reset} />;
}
