import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Renders a back button. Required on any screen that isn't a tab root (standalone PWAs have no browser back). */
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
  className?: string;
}

const backClass =
  "-ml-2 inline-flex h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function PageHeader({ title, description, backHref, backLabel = "Back", actions, className }: PageHeaderProps) {
  return (
    <div className={cn("mb-5 lg:mb-7", className)}>
      {backHref && (
        /* Sticky on phones so back (and primary actions) stay reachable in a standalone PWA. */
        <div className="sticky top-[env(safe-area-inset-top)] z-30 -mx-4 -mt-4 mb-1 flex h-14 items-center justify-between border-b border-transparent bg-background/85 px-4 backdrop-blur-md lg:static lg:mx-0 lg:mt-0 lg:h-auto lg:bg-transparent lg:px-0 lg:backdrop-blur-none">
          <Link href={backHref} className={backClass}>
            <ArrowLeft className="size-4" aria-hidden />
            {backLabel}
          </Link>
          {actions && <div className="flex items-center gap-2 lg:hidden">{actions}</div>}
        </div>
      )}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-balance text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] lg:text-[28px]">{title}</h1>
          {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className={cn("shrink-0 items-center gap-2", backHref ? "hidden lg:flex" : "flex")}>{actions}</div>}
      </div>
    </div>
  );
}
