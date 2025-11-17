"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useBatchStore } from "@/lib/store/useBatchStore";
import type { Batch, CompletionData, LotMaterial } from "@/lib/types";

type CompletionFormProps = {
  batch: Batch;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CompletionForm({
  batch,
  open,
  onOpenChange,
}: CompletionFormProps) {
  const [actualYield, setActualYield] = useState<string>(
    String(batch.targetQty)
  );
  const [scrapQty, setScrapQty] = useState<string>("0");
  const [materialsUsed, setMaterialsUsed] = useState<LotMaterial[]>(
    batch.materials.map((m) => ({
      id: m.id,
      name: m.name,
      plannedQty: m.plannedQty,
      actualQty: m.plannedQty,
      uom: m.uom,
    }))
  );
  const [notes, setNotes] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const myState = useBatchStore.getState();
  const { completeBatch, currentOperator, generateLotNumber } = myState;

  // const { completeBatch, currentOperator, generateLotNumber } = useBatchStore(
  //   (state) => ({
  //     completeBatch: state.completeBatch,
  //     currentOperator: state.currentOperator,
  //     generateLotNumber: state.generateLotNumber,
  //   }),
  //   shallow
  // )

  // Calculate lot number preview using shared helper
  const lotNumberPreview = generateLotNumber(batch.id);

  // Reset form when dialog opens/closes or batch changes
  useEffect(() => {
    if (open) {
      setActualYield(String(batch.targetQty));
      setScrapQty("0");
      setMaterialsUsed(
        batch.materials.map((m) => ({
          id: m.id,
          name: m.name,
          plannedQty: m.plannedQty,
          actualQty: m.plannedQty,
          uom: m.uom,
        }))
      );
      setNotes("");
    }
  }, [open, batch]);

  const handleMaterialQtyChange = (index: number, value: string) => {
    setMaterialsUsed((prev) =>
      prev.map((m, i) => {
        if (i !== index) {
          return m;
        }
        if (value === "") {
          return { ...m, actualQty: m.plannedQty };
        }
        const parsed = Number.parseFloat(value);
        if (Number.isNaN(parsed)) {
          return m; // Keep previous value if invalid
        }
        return { ...m, actualQty: parsed };
      })
    );
  };

  const handleSubmit = async () => {
    // Check authorization
    if (!currentOperator || currentOperator.role === "viewer") {
      toast.error("Only operators can complete batches");
      return;
    }

    // Parse and validate actualYield
    const actualYieldNum = Number.parseFloat(actualYield);
    if (Number.isNaN(actualYieldNum) || actualYieldNum <= 0) {
      toast.error("Actual yield must be greater than 0");
      return;
    }

    // Parse scrapQty (default to 0 if empty or invalid)
    const scrapQtyNum = Number.parseFloat(scrapQty);
    const scrapQtyFinal = Number.isNaN(scrapQtyNum) ? 0 : scrapQtyNum;

    try {
      setIsSubmitting(true);

      // Prepare completion data with explicit material transformation
      const completionData: CompletionData = {
        actualYield: actualYieldNum,
        scrapQty: scrapQtyFinal,
        materialsUsed: materialsUsed.map((m) => ({
          id: m.id,
          name: m.name,
          plannedQty: m.plannedQty,
          actualQty: m.actualQty,
          uom: m.uom,
        })),
        notes: notes.trim() || undefined,
      };

      // Call completeBatch action and capture returned lot number
      const lotNumber = await Promise.resolve().then(() =>
        completeBatch(batch.id, completionData)
      );

      // Show success toast with returned lot number
      toast.success(
        `Batch ${batch.id} completed successfully. Lot: ${lotNumber}`
      );

      // Close dialog
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to complete batch:", error);
      toast.error(
        `Failed to complete batch: ${error instanceof Error ? error.message : "Unknown error"}`
      );
      // Keep dialog open on error so user can retry
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Complete Batch {batch.id}</DialogTitle>
          <DialogDescription>{batch.product}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Batch ID */}
          <div className="space-y-2">
            <label className="font-medium text-sm" htmlFor="batch-id">
              Batch ID
            </label>
            <Input
              className="text-muted-foreground"
              disabled
              value={batch.id}
            />
          </div>

          {/* Lot Number */}
          <div className="space-y-2">
            <label className="font-medium text-sm" htmlFor="lot-number">
              Lot Number
            </label>
            <Input
              className="text-muted-foreground"
              disabled
              value={lotNumberPreview}
            />
          </div>

          {/* Actual Yield */}
          <div className="space-y-2">
            <label className="font-medium text-sm" htmlFor="actual-yield">
              Actual Yield ({batch.uom})
            </label>
            <Input
              min={0}
              onChange={(e) => setActualYield(e.target.value)}
              step={1}
              type="number"
              value={actualYield}
            />
          </div>

          {/* Scrap Quantity */}
          <div className="space-y-2">
            <label className="font-medium text-sm" htmlFor="scrap-quantity">
              Scrap Quantity ({batch.uom}){" "}
              <span className="text-muted-foreground">(Optional)</span>
            </label>
            <Input
              min={0}
              onChange={(e) => setScrapQty(e.target.value)}
              step={1}
              type="number"
              value={scrapQty}
            />
          </div>

          {/* Materials Used Table */}
          <div className="space-y-2">
            <label className="font-medium text-sm" htmlFor="materials-used">
              Materials Used
            </label>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Material Name</TableHead>
                    <TableHead>Planned Qty</TableHead>
                    <TableHead>Actual Qty</TableHead>
                    <TableHead>UoM</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {materialsUsed.map((material, index) => (
                    <TableRow key={material.id}>
                      <TableCell className="font-medium">
                        {material.name}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {material.plannedQty}
                      </TableCell>
                      <TableCell>
                        <Input
                          className="w-24"
                          min={0}
                          onChange={(e) =>
                            handleMaterialQtyChange(index, e.target.value)
                          }
                          type="number"
                          value={material.actualQty}
                        />
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {material.uom}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Completion Notes */}
          <div className="space-y-2">
            <label className="font-medium text-sm" htmlFor="notes">
              Notes <span className="text-muted-foreground">(Optional)</span>
            </label>
            <Textarea
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any observations or issues..."
              rows={3}
              value={notes}
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            disabled={isSubmitting}
            onClick={() => onOpenChange(false)}
            variant="outline"
          >
            Cancel
          </Button>
          <Button disabled={isSubmitting} onClick={handleSubmit}>
            {isSubmitting ? "Completing..." : "Complete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
