import { PageHeader } from "@/components/layout/page-header";
import { TicketDetailSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <>
      <PageHeader title="Ticket" />
      <TicketDetailSkeleton />
    </>
  );
}
