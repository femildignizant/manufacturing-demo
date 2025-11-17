"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BatchCard } from "@/components/batch-card";
import { DashboardHeader } from "@/components/dashboard-header";
import { ErrorBoundary } from "@/components/error-boundary";
import { HistoryTable } from "@/components/history-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useBatchStore } from "@/lib/store/useBatchStore";

export default function DashboardPage() {
  const router = useRouter();
  const currentOperator = useBatchStore((state) => state.currentOperator);
  const batches = useBatchStore((state) => state.batches);
  const [isChecking, setIsChecking] = useState(true);

  const activeBatches = batches.filter((batch) => batch.status !== "Completed");

  useEffect(() => {
    if (currentOperator) {
      setIsChecking(false);
    } else {
      router.push("/login");
    }
  }, [currentOperator, router]);

  if (isChecking || !currentOperator) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col">
        <DashboardHeader />
        <div className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-4 md:p-6">
          <div className="space-y-2">
            <h1 className="font-bold text-3xl">Manufacturing Dashboard</h1>
          </div>

          <Tabs className="w-full" defaultValue="active">
            <TabsList className="overflow-x-auto">
              <TabsTrigger value="active">Active Batches</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>

            <TabsContent className="mt-6" value="active">
              {activeBatches.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">
                  No active batches. All batches are completed.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {activeBatches.map((batch) => (
                    <BatchCard batch={batch} key={batch.id} />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent className="mt-6" value="history">
              <HistoryTable />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </ErrorBoundary>
  );
}
