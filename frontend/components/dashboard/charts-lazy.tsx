"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

/** Recharts is code-split: it only loads on the dashboard, after first paint. */
export const ChartsLazy = dynamic(() => import("@/components/dashboard/charts"), {
  ssr: false,
  loading: () => (
    <div className="grid gap-4 lg:grid-cols-2" aria-hidden>
      <Skeleton className="h-60 rounded-xl" />
      <Skeleton className="h-60 rounded-xl" />
    </div>
  ),
});
