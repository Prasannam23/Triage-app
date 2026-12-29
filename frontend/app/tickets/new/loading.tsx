import { PageHeader } from "@/components/layout/page-header";
import { FormSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <>
      <PageHeader title="New ticket" />
      <FormSkeleton />
    </>
  );
}
