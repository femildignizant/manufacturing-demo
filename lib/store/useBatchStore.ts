"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Batch,
  CompletedLot,
  CompletionData,
  LotFilters,
  Operator,
} from "@/lib/types";

type BatchStore = {
  // State
  batches: Batch[];
  completedLots: CompletedLot[];
  currentOperator: Operator | null;

  // Actions
  setOperator: (operator: Operator) => void;
  clearOperator: () => void;
  startBatch: (batchId: string, operator: string) => void;
  pauseBatch: (batchId: string, reason?: string) => void;
  resumeBatch: (batchId: string) => void;
  completeBatch: (batchId: string, completion: CompletionData) => string;
  resetDemoData: () => void;

  // Filters
  filterLots: (filters: LotFilters) => CompletedLot[];

  // Helpers
  generateLotNumber: (batchId: string) => string;
};

// Initial seed data
const initialBatches: Batch[] = [
  {
    id: "B-001",
    product: "Chocolate Syrup 10L",
    targetQty: 1000,
    uom: "L",
    status: "Planned",
    startTime: null,
    endTime: null,
    operator: null,
    materials: [
      { id: "M1", name: "Cocoa Powder", plannedQty: 200, uom: "kg" },
      { id: "M2", name: "Sugar", plannedQty: 300, uom: "kg" },
      { id: "M3", name: "Milk", plannedQty: 500, uom: "L" },
    ],
  },
  {
    id: "B-002",
    product: "Vanilla Mix 5L",
    targetQty: 500,
    uom: "L",
    status: "In Process",
    startTime: "2025-11-17T08:00:00Z",
    endTime: null,
    operator: null,
    materials: [
      { id: "M4", name: "Vanilla Extract", plannedQty: 50, uom: "L" },
      { id: "M5", name: "Cream", plannedQty: 450, uom: "L" },
    ],
  },
];

// Helper functions for filtering
const parseDate = (dateString: string): Date | null => {
  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? null : date;
};

const matchesDateRange = (
  lot: CompletedLot,
  dateFrom?: string,
  dateTo?: string
): boolean => {
  if (dateFrom) {
    const fromDate = parseDate(dateFrom);
    if (fromDate) {
      const lotDate = parseDate(lot.completedAt);
      if (!lotDate || lotDate < fromDate) {
        return false;
      }
    }
  }
  if (dateTo) {
    const toDate = parseDate(dateTo);
    if (toDate) {
      const lotDate = parseDate(lot.completedAt);
      if (!lotDate || lotDate > toDate) {
        return false;
      }
    }
  }
  return true;
};

export type BatchStoreState = BatchStore;

export const useBatchStore = create<BatchStore>()(
  persist(
    (set, get) => ({
      // Initial state
      batches: initialBatches,
      completedLots: [],
      currentOperator: null,

      // Actions
      setOperator: (operator: Operator) => {
        set({ currentOperator: operator });
      },

      clearOperator: () => {
        set({ currentOperator: null });
      },

      startBatch: (batchId: string, operator: string) => {
        set((state) => ({
          batches: state.batches.map((batch) =>
            batch.id === batchId
              ? {
                  ...batch,
                  status: "In Process",
                  startTime: new Date().toISOString(),
                  operator,
                }
              : batch
          ),
        }));
      },

      pauseBatch: (batchId: string, reason?: string) => {
        set((state) => ({
          batches: state.batches.map((batch) =>
            batch.id === batchId
              ? {
                  ...batch,
                  status: "Paused",
                  pauseReason: reason,
                }
              : batch
          ),
        }));
      },

      resumeBatch: (batchId: string) => {
        set((state) => ({
          batches: state.batches.map((batch) =>
            batch.id === batchId
              ? {
                  ...batch,
                  status: "In Process",
                  pauseReason: undefined,
                }
              : batch
          ),
        }));
      },

      completeBatch: (batchId: string, completion: CompletionData): string => {
        const state = get();
        const batch = state.batches.find((b) => b.id === batchId);

        if (!batch) {
          throw new Error(`Batch ${batchId} not found`);
        }

        // Generate lot number
        const existingLots = state.completedLots.filter((lot) =>
          lot.lotNumber.startsWith(`LOT-${batchId}`)
        );
        const increment = existingLots.length + 1;
        const lotNumber = `LOT-${batchId}-${String(increment).padStart(2, "0")}`;

        // Determine operator: prefer batch.operator, fall back to currentOperator?.name, then default
        const operator =
          batch.operator || state.currentOperator?.name || "Unknown";

        // Create completed lot
        const completedLot: CompletedLot = {
          lotNumber,
          batchId,
          product: batch.product,
          actualYield: completion.actualYield,
          scrapQty: completion.scrapQty,
          uom: batch.uom,
          completedAt: new Date().toISOString(),
          operator,
          materialsUsed: completion.materialsUsed,
          notes: completion.notes,
        };

        // Update batch and add completed lot
        set((currentState) => ({
          batches: currentState.batches.map((b) =>
            b.id === batchId
              ? {
                  ...b,
                  status: "Completed",
                  endTime: new Date().toISOString(),
                }
              : b
          ),
          completedLots: [...currentState.completedLots, completedLot],
        }));

        return lotNumber;
      },

      resetDemoData: () => {
        // Deep clone initialBatches to avoid sharing object references
        const clonedBatches = initialBatches.map((batch) => ({
          ...batch,
          materials: batch.materials.map((material) => ({ ...material })),
        }));
        set({
          batches: clonedBatches,
          completedLots: [],
          // Keep currentOperator unchanged
        });
      },

      filterLots: (filters: LotFilters) => {
        const state = get();
        const lots = [...state.completedLots];

        return lots.filter((lot) => {
          if (
            filters.lotNumber &&
            !lot.lotNumber
              .toLowerCase()
              .includes(filters.lotNumber.toLowerCase())
          ) {
            return false;
          }
          if (filters.product && lot.product !== filters.product) {
            return false;
          }
          if (filters.operator && lot.operator !== filters.operator) {
            return false;
          }
          return matchesDateRange(lot, filters.dateFrom, filters.dateTo);
        });
      },

      generateLotNumber: (batchId: string): string => {
        const state = get();
        const existingLots = state.completedLots.filter((lot) =>
          lot.lotNumber.startsWith(`LOT-${batchId}`)
        );
        const increment = existingLots.length + 1;
        return `LOT-${batchId}-${String(increment).padStart(2, "0")}`;
      },
    }),
    {
      name: "mes-storage",
      partialize: (state) => ({
        batches: state.batches,
        completedLots: state.completedLots,
        currentOperator: state.currentOperator,
      }),
    }
  )
);
