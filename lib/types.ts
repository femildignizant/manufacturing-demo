// TypeScript interfaces for Manufacturing Execution System

export type Operator = {
  id: string;
  name: string;
  role: "operator" | "viewer";
};

export type Material = {
  id: string;
  name: string;
  plannedQty: number;
  actualQty?: number;
  uom: string;
};

export type LotMaterial = {
  id: string;
  name: string;
  plannedQty: number;
  actualQty: number;
  uom: string;
};

export type Batch = {
  id: string;
  product: string;
  targetQty: number;
  uom: string;
  status: "Planned" | "In Process" | "Paused" | "Completed";
  startTime: string | null;
  endTime: string | null;
  pauseReason?: string;
  operator: string | null;
  materials: Material[];
};

export type CompletedLot = {
  lotNumber: string;
  batchId: string;
  product: string;
  actualYield: number;
  scrapQty: number;
  uom: string;
  completedAt: string;
  operator: string;
  materialsUsed: LotMaterial[];
  notes?: string;
};

export type TraceabilityNode = {
  id: string;
  type: "material" | "batch" | "lot";
  data: {
    label: string;
    quantity?: number;
    uom?: string;
    details: Material | Batch | CompletedLot;
  };
};

export type CompletionData = {
  actualYield: number;
  scrapQty: number;
  materialsUsed: LotMaterial[];
  notes?: string;
};

export type LotFilters = {
  lotNumber?: string;
  product?: string;
  operator?: string;
  dateFrom?: string;
  dateTo?: string;
};

// Traceability graph node types
// Note: These node types ("material", "batch", "lot") intentionally differ from
// the example in docs/main.md which uses "input" and "output" types.
// The current implementation uses semantic node types that better represent
// the actual traceability entities in the manufacturing domain.
export type TraceabilityNodeType = "material" | "batch" | "lot";
