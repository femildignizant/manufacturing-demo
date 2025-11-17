"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CompletionForm } from "@/components/completion-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBatchStore } from "@/lib/store/useBatchStore";
import type { Batch } from "@/lib/types";

function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function getStatusBadgeVariant(
  status: Batch["status"]
): "outline" | "default" | "secondary" {
  switch (status) {
    case "Planned":
      return "outline";
    case "In Process":
      return "default";
    case "Paused":
      return "secondary";
    case "Completed":
      return "outline";
    default:
      return "outline";
  }
}

function PauseSelect({
  isLoading,
  isViewer,
  onCancel,
  onConfirm,
  pauseReason,
  setPauseReason,
}: {
  isLoading: boolean;
  isViewer: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  pauseReason: string;
  setPauseReason: (value: string) => void;
}) {
  return (
    <>
      <Select
        disabled={Boolean(isLoading)}
        onValueChange={setPauseReason}
        value={pauseReason}
      >
        <SelectTrigger className="flex-1">
          <SelectValue placeholder="Select reason" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Material Shortage">Material Shortage</SelectItem>
          <SelectItem value="Equipment Issue">Equipment Issue</SelectItem>
          <SelectItem value="Break">Break</SelectItem>
          <SelectItem value="Other">Other</SelectItem>
        </SelectContent>
      </Select>
      <Button
        className="max-w-24"
        disabled={Boolean(isViewer || isLoading)}
        onClick={onCancel}
        variant="outline"
      >
        Cancel
      </Button>
      <Button
        className="max-w-24"
        disabled={Boolean(isViewer || !pauseReason || isLoading)}
        onClick={onConfirm}
      >
        {isLoading ? "Processing..." : "Confirm"}
      </Button>
    </>
  );
}

function BatchActions({
  batch,
  canMutate,
  isLoading,
  isViewer,
  onComplete,
  onPause,
  onResume,
  onStart,
  pauseReason,
  setPauseReason,
  showPauseSelect,
  setShowPauseSelect,
}: {
  batch: Batch;
  canMutate: boolean;
  isLoading: boolean;
  isViewer: boolean;
  onComplete: () => void;
  onPause: () => void;
  onResume: () => void;
  onStart: () => void;
  pauseReason: string;
  setPauseReason: (value: string) => void;
  showPauseSelect: boolean;
  setShowPauseSelect: (value: boolean) => void;
}) {
  if (batch.status === "Planned") {
    return (
      <Button
        className="flex-1"
        disabled={Boolean(!canMutate || isLoading)}
        onClick={onStart}
      >
        {isLoading ? "Processing..." : "Start"}
      </Button>
    );
  }

  if (batch.status === "In Process") {
    if (showPauseSelect) {
      return (
        <PauseSelect
          isLoading={isLoading}
          isViewer={isViewer}
          onCancel={() => {
            setShowPauseSelect(false);
            setPauseReason("");
          }}
          onConfirm={onPause}
          pauseReason={pauseReason}
          setPauseReason={setPauseReason}
        />
      );
    }
    return (
      <>
        <Button
          className="flex-1"
          disabled={Boolean(isViewer || isLoading)}
          onClick={() => setShowPauseSelect(true)}
          variant="outline"
        >
          Pause
        </Button>
        <Button
          className="flex-1"
          disabled={Boolean(!canMutate || isLoading)}
          onClick={onComplete}
        >
          Complete
        </Button>
      </>
    );
  }

  if (batch.status === "Paused") {
    return (
      <Button
        className="flex-1"
        disabled={Boolean(isViewer || isLoading)}
        onClick={onResume}
      >
        {isLoading ? "Processing..." : "Resume"}
      </Button>
    );
  }

  return null;
}

export function BatchCard({ batch }: { batch: Batch }) {
  const [elapsedTime, setElapsedTime] = useState(0);
  const [pauseReason, setPauseReason] = useState<string>("");
  const [showPauseSelect, setShowPauseSelect] = useState(false);
  const [showCompletionForm, setShowCompletionForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const currentOperator = useBatchStore((state) => state.currentOperator);
  const startBatch = useBatchStore((state) => state.startBatch);
  const pauseBatch = useBatchStore((state) => state.pauseBatch);
  const resumeBatch = useBatchStore((state) => state.resumeBatch);

  const isViewer = currentOperator?.role === "viewer";
  const canMutate = !!currentOperator && !isViewer;

  // Timer logic
  useEffect(() => {
    if (batch.status === "In Process" && batch.startTime) {
      // Set initial elapsed time synchronously
      const elapsed = Math.floor(
        (Date.now() - new Date(batch?.startTime ?? "").getTime()) / 1000
      );
      setElapsedTime(elapsed);

      // Then set up interval for updates
      const interval = setInterval(() => {
        const elapsed2 = Math.floor(
          (Date.now() - new Date(batch?.startTime ?? "").getTime()) / 1000
        );
        setElapsedTime(elapsed2);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [batch.status, batch.startTime]);

  const handleStart = async () => {
    if (!isViewer && currentOperator) {
      try {
        setIsLoading(true);
        await Promise.resolve().then(() => {
          startBatch(batch.id, currentOperator.name);
        });
        toast.success(`Batch ${batch.id} started successfully`);
      } catch (error) {
        console.error("Failed to start batch:", error);
        toast.error(
          `Failed to start batch: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handlePause = async () => {
    if (!isViewer && pauseReason) {
      try {
        setIsLoading(true);
        await Promise.resolve().then(() => {
          pauseBatch(batch.id, pauseReason);
        });
        toast.success(`Batch ${batch.id} paused: ${pauseReason}`);
        setPauseReason("");
        setShowPauseSelect(false);
      } catch (error) {
        console.error("Failed to pause batch:", error);
        toast.error(
          `Failed to pause batch: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleResume = async () => {
    if (!isViewer) {
      try {
        setIsLoading(true);
        await Promise.resolve().then(() => {
          resumeBatch(batch.id);
        });
        toast.success(`Batch ${batch.id} resumed`);
      } catch (error) {
        console.error("Failed to resume batch:", error);
        toast.error(
          `Failed to resume batch: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleComplete = () => {
    setShowCompletionForm(true);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{batch.id}</CardTitle>
        <CardDescription>{batch.product}</CardDescription>
        <CardAction>
          <Badge variant={getStatusBadgeVariant(batch.status)}>
            {batch.status}
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-3">
        <div>
          <span className="text-muted-foreground text-sm">
            Target Quantity:{" "}
          </span>
          <span className="font-medium text-sm">
            {batch.targetQty} {batch.uom}
          </span>
        </div>

        <div>
          <span className="text-muted-foreground text-sm">Operator: </span>
          <span className="font-medium text-sm">
            {batch.operator || "Not assigned"}
          </span>
        </div>

        {batch.status === "In Process" && (
          <div>
            <span className="text-muted-foreground text-sm">Elapsed: </span>
            <span className="font-mono font-semibold text-lg">
              {formatTime(elapsedTime)}
            </span>
          </div>
        )}

        {batch.status === "Paused" && batch.pauseReason && (
          <div>
            <span className="text-muted-foreground text-sm">Reason: </span>
            <span className="font-medium text-sm">{batch.pauseReason}</span>
          </div>
        )}

        {(() => {
          const materials = batch.materials || [];
          return materials.length > 0 ? (
            <div className="border-t pt-3">
              <div className="space-y-1">
                {materials.slice(0, 4).map((material) => (
                  <div className="text-xs" key={material.id}>
                    <span className="text-muted-foreground">
                      {material.name}:{" "}
                    </span>
                    <span className="font-medium">
                      {material.plannedQty} {material.uom}
                    </span>
                  </div>
                ))}
                {materials.length > 4 && (
                  <div className="text-muted-foreground text-xs">
                    +{materials.length - 4} more
                  </div>
                )}
              </div>
            </div>
          ) : null;
        })()}
      </CardContent>

      <CardFooter className="mt-auto flex gap-2">
        <BatchActions
          batch={batch}
          canMutate={canMutate}
          isLoading={isLoading}
          isViewer={isViewer}
          onComplete={handleComplete}
          onPause={handlePause}
          onResume={handleResume}
          onStart={handleStart}
          pauseReason={pauseReason}
          setPauseReason={setPauseReason}
          setShowPauseSelect={setShowPauseSelect}
          showPauseSelect={showPauseSelect}
        />
      </CardFooter>
      <CompletionForm
        batch={batch}
        onOpenChange={setShowCompletionForm}
        open={showCompletionForm}
      />
    </Card>
  );
}
