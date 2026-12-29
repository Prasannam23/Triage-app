"use client";

import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

export function DeleteTicketDialog({ onConfirm, deleting }: { onConfirm: () => void; deleting: boolean }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" className="text-destructive hover:bg-destructive/10 hover:text-destructive">
          <Trash2 aria-hidden /> Delete
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <div className="space-y-1.5">
          <AlertDialogTitle className="text-lg font-semibold tracking-tight">Delete this ticket?</AlertDialogTitle>
          <AlertDialogDescription>
            The ticket and its AI analysis will be removed for everyone. This can&apos;t be undone.
          </AlertDialogDescription>
        </div>
        <DialogFooter>
          <AlertDialogCancel>Keep ticket</AlertDialogCancel>
          <AlertDialogAction
            disabled={deleting}
            onClick={(e) => {
              e.preventDefault();
              onConfirm();
            }}
          >
            {deleting && <Loader2 className="animate-spin" aria-hidden />}
            Delete ticket
          </AlertDialogAction>
        </DialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
