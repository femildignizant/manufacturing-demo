"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useBatchStore } from "@/lib/store/useBatchStore";

export function DashboardHeader() {
  const router = useRouter();
  const currentOperator = useBatchStore((state) => state.currentOperator);
  const resetDemoData = useBatchStore((state) => state.resetDemoData);
  const clearOperator = useBatchStore((state) => state.clearOperator);

  const [showResetDialog, setShowResetDialog] = useState(false);

  const handleLogout = () => {
    clearOperator();
    toast.info("Logged out successfully");
    router.push("/login");
  };

  const handleResetConfirm = () => {
    resetDemoData();
    setShowResetDialog(false);
    toast.success("Demo data has been reset successfully");
  };

  const isViewer = currentOperator?.role === "viewer";

  return (
    <>
      <header className="sticky top-0 z-10 border-b bg-background">
        <div className="mx-auto max-w-7xl px-4 py-4 md:px-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-xl">MES Demo</h1>
            </div>

            <div className="flex w-full flex-col items-start gap-3 md:w-auto md:flex-row md:items-center md:gap-4">
              {currentOperator && (
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-sm">
                    {currentOperator.name}
                  </span>
                  <Badge variant="secondary">{currentOperator.role}</Badge>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  className="min-h-[44px] min-w-[44px]"
                  disabled={isViewer}
                  onClick={() => setShowResetDialog(true)}
                  variant="outline"
                >
                  Reset Demo Data
                </Button>
                <Button
                  className="min-h-[44px] min-w-[44px]"
                  onClick={handleLogout}
                  variant="outline"
                >
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <Dialog onOpenChange={setShowResetDialog} open={showResetDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Demo Data</DialogTitle>
            <DialogDescription>
              This will reset all batches to their initial state and clear all
              completed lots. This action cannot be undone. Are you sure you
              want to continue?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setShowResetDialog(false)} variant="outline">
              Cancel
            </Button>
            <Button onClick={handleResetConfirm} variant="destructive">
              Reset Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
