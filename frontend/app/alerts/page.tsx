import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { AlertsView } from "@/components/alerts/alerts-view";

export const metadata: Metadata = { title: "Alerts" };

export default function AlertsPage() {
  return (
    <>
      <PageHeader title="Alerts" description="Urgent tickets are sent to your n8n workflow." />
      <AlertsView />
    </>
  );
}
