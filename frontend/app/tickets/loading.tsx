import { PageHeader } from "@/components/layout/page-header";
import { TicketListSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <>
      <PageHeader title="Tickets" />
      <TicketListSkeleton />
    </>
  );
}
