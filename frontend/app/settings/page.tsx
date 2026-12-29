import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { InstallCard } from "@/components/settings/install-card";
import { ThemeSegmented } from "@/components/layout/theme-toggle";

export const metadata: Metadata = { title: "Settings" };

function Group({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="space-y-2.5">
      <div className="px-1">
        <h2 className="text-sm font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export default function SettingsPage() {
  const apiHost = (() => {
    try {
      return process.env.NEXT_PUBLIC_API_URL ? new URL(process.env.NEXT_PUBLIC_API_URL).host : "Not configured";
    } catch {
      return "Invalid URL";
    }
  })();

  return (
    <>
      <PageHeader title="Settings" />
      <div className="max-w-2xl space-y-7">
        <Group title="Appearance" description="System follows your device's light or dark setting.">
          <Card className="p-3">
            <ThemeSegmented />
          </Card>
        </Group>

        <Group title="App">
          <InstallCard />
        </Group>

        <Group title="About">
          <Card className="p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <Image src="/icons/icon-192.png" alt="" width={48} height={48} className="size-12 rounded-[13px] shadow-sm" />
              <div>
                <p className="font-semibold tracking-tight">Triage</p>
                <p className="text-sm text-muted-foreground">Version 0.1.0</p>
              </div>
            </div>
            <dl className="mt-4 divide-y text-sm">
              <div className="flex justify-between gap-4 pb-2.5">
                <dt className="text-muted-foreground">API server</dt>
                <dd className="break-all text-right">{apiHost}</dd>
              </div>
              <div className="flex justify-between gap-4 pt-2.5">
                <dt className="text-muted-foreground">Shortcuts</dt>
                <dd className="text-right text-muted-foreground">
                  <kbd className="rounded border bg-muted px-1.5 font-sans text-xs text-foreground">C</kbd> new ticket,{" "}
                  <kbd className="rounded border bg-muted px-1.5 font-sans text-xs text-foreground">/</kbd> search
                </dd>
              </div>
            </dl>
          </Card>
        </Group>
      </div>
    </>
  );
}
