import { PageHeader } from "@/components/layout/page-header";
import { DashboardSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <>
      <PageHeader title="Dashboard" />
      <DashboardSkeleton />
    </>
  );
}
