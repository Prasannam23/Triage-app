import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function TicketCardSkeleton() {
  return (
    <Card className="space-y-3 py-3.5 pl-5 pr-4">
      <div className="flex items-center gap-3">
        <Skeleton className="size-9 rounded-full" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-3 w-2/5" />
        </div>
      </div>
      <Skeleton className="h-3.5 w-full" />
      <div className="flex gap-2">
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
    </Card>
  );
}

export function TicketListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading tickets" className="space-y-3">
      {Array.from({ length: count }, (_, i) => (
        <TicketCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading dashboard" className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Card key={i} className="space-y-3 p-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-8 w-14" />
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
      <TicketListSkeleton count={3} />
    </div>
  );
}

export function TicketDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading ticket" className="space-y-5">
      <Skeleton className="h-7 w-4/5" />
      <div className="flex gap-3">
        <Skeleton className="h-11 w-36" />
        <Skeleton className="h-11 w-28" />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_23rem]">
        <Skeleton className="h-64 rounded-xl lg:order-2" />
        <Skeleton className="h-64 rounded-xl lg:order-1" />
      </div>
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div role="status" aria-label="Loading form" className="max-w-2xl space-y-5">
      <Skeleton className="h-11" />
      <Skeleton className="h-40" />
      <Skeleton className="h-11" />
      <Skeleton className="h-11 w-36" />
    </div>
  );
}

export function SettingsSkeleton() {
  return (
    <div role="status" aria-label="Loading settings" className="max-w-2xl space-y-4">
      <Skeleton className="h-32 rounded-xl" />
      <Skeleton className="h-36 rounded-xl" />
      <Skeleton className="h-28 rounded-xl" />
    </div>
  );
}
