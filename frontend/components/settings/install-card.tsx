"use client";

import { useState } from "react";
import { CheckCircle2, Download, PlusSquare, Share, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useInstallPrompt } from "@/hooks/use-install-prompt";

export function InstallCard() {
  const { installed, isIOS, canPrompt, install } = useInstallPrompt();
  const [sheet, setSheet] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smartphone className="size-4 text-primary" aria-hidden /> Install app
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {installed ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="size-4 text-primary" aria-hidden /> Triage is installed on this device.
          </p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Add Triage to your home screen for a full-screen app that opens instantly and works offline.
            </p>
            {canPrompt && (
              <Button onClick={() => void install()}>
                <Download aria-hidden /> Install app
              </Button>
            )}
            {!canPrompt && isIOS && (
              <Button onClick={() => setSheet(true)}>
                <Share aria-hidden /> How to install
              </Button>
            )}
            {!canPrompt && !isIOS && (
              <p className="text-sm text-muted-foreground">
                Use your browser&apos;s menu and choose <strong className="font-medium text-foreground">Install app</strong>{" "}
                or <strong className="font-medium text-foreground">Add to Home screen</strong>.
              </p>
            )}
          </>
        )}
      </CardContent>

      <Dialog open={sheet} onOpenChange={setSheet}>
        <DialogContent>
          <DialogTitle>Install on iPhone or iPad</DialogTitle>
          <DialogDescription>Safari doesn&apos;t offer an install button, so add it from the share menu.</DialogDescription>
          <ol className="space-y-3 text-sm">
            <li className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted"><Share className="size-4" aria-hidden /></span>
              <span>Tap <strong className="font-medium">Share</strong> in Safari&apos;s toolbar.</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted"><PlusSquare className="size-4" aria-hidden /></span>
              <span>Scroll down and tap <strong className="font-medium">Add to Home Screen</strong>.</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted"><CheckCircle2 className="size-4" aria-hidden /></span>
              <span>Tap <strong className="font-medium">Add</strong>. Triage appears on your home screen.</span>
            </li>
          </ol>
          <Button onClick={() => setSheet(false)}>Got it</Button>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
