import { PageHeader } from "@/components/layout/page-header";
import { SettingsSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <>
      <PageHeader title="Settings" />
      <SettingsSkeleton />
    </>
  );
}
