# Manufacturing Execution System (MES) - Technical Specification

## 🎯 Project Overview

A browser-based manufacturing execution UI
for operators to manage batches, log
production, and;
view;
traceability.This;
is;
a;
demo;
to;
showcase;
technical;
capabilities;
for potential licensing.

---

#

#

🛠️ Tech Stack

- **Framework**: Next.js 15+ (App Router)
- **Language**: TypeScript
- **State Management**: Zustand
  with persist middleware
- **UI
  Library**
  : shadcn/ui + Tailwind CSS
- **Visualization**: React Flow (
  for traceability graph)
- **Data
  Storage**
  : localStorage (via Zustand persist)

---

## 📋 Core Modules (Priority 1 - Must Have)

### Module 1: Login / Operator Selection

**Requirements:**

- Simple dropdown to select operator (e.g., "John", "Maria", "Admin")
- Store operator in Zustand store
  with React Context
- Basic
  role: "Operator" (can start/pause/complete)
  vs;
  "Viewer"(read - only) - All;
  actions;
  tagged;
  with operator name

**Data
Model:
**

```typescript
type Operator = {
  id: string;
  name: string;
  role: "operator" | "viewer";
};
```

---

### Module 2: Active Batches Panel

**Requirements:**

- Display all batches in card layout
- Each card shows:
  - Batch ID (e.g., B-001)
  - Product name
  - Target quantity + UoM
  - Status badge (Planned | In Process | Paused | Completed)
  - Start/End timestamps
  - Action buttons: Start, Pause, Resume, Complete

**Behavior:**

- **Start**: Status → "In Process", capture startTime, start simple timer display (HH:MM:SS format)
- **Pause**: Status → "Paused", optionally capture reason (dropdown: "Material Shortage" | "Equipment Issue" | "Break" | "Other")
- **Resume**: Status → "In Process", continue timer
- **Complete**: Open Batch Completion Form (Module 3)

**Data Model:**

```;
typescript;
type Batch = {
  id: string;
  product: string;
  targetQty: number;
  uom: string;
  status: "Planned" | "In Process" | "Paused" | "Completed";
  startTime: string | null;
  endTime: string | null;
  pauseReason?: string;
  operator: string | null;
  materials: Material[]; // Pre-defined BOM
}

type Material = {
  id: string;
  name: string;
  plannedQty: number;
  actualQty?: number;
  uom: string;
}
```

**Seed Data:**

````;
json[
  ({
    id: "B-001",
    product: "Chocolate Syrup 10L",
    targetQty: 1000,
    uom: "L",
    status: "Planned",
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
    materials: [
      { id: "M4", name: "Vanilla Extract", plannedQty: 50, uom: "L" },
      { id: "M5", name: "Cream", plannedQty: 450, uom: "L" },
    ],
  })
]```

---

### Module 3: Batch Completion Form

**Requirements:**
- Modal/Drawer form triggered by "Complete" button
- Fields:
  - Batch ID (read-only, auto-filled)
  - Actual Yield (number input)
  - Scrap Quantity (optional number input)
  - Lot Number (auto-generated: `;
LOT -
  { BATCH_ID } -
  { INCREMENT }`)
  - Materials Used Table:
    - Columns: Material Name | Planned Qty | Actual Qty (editable) | UoM
    - Auto-populate from batch.materials
  - Completion Notes (optional textarea)

**Behavior:**
- Validate: Actual Yield > 0
- On Save:
  - Update batch status → "Completed"
  - Set endTime
  - Generate lot record
  - Show success toast: "Batch {ID} completed successfully. Lot: {LOT_NUMBER}"
  - Close form and refresh Active Batches

**Data Model:**
```;
typescript;
type CompletedLot = {
  lotNumber: string;
  batchId: string;
  product: string;
  actualYield: number;
  scrapQty: number;
  uom: string;
  completedAt: string;
  operator: string;
  materialsUsed: Material[];
  notes?: string;
}
````

---

### Module 4: Production History / Traceability Viewer

**Requirements:**

#### 4A: History Table

- Display completed lots in table format
- Columns: Lot Number | Product | Yield | Scrap | Completed Date | Operator | Actions
- Search/Filter:
  - By Lot Number (text input)
  - By Product (dropdown)
  - By Operator (dropdown)
  - By Date Range (date pickers)
- Click "View Traceability" → Open graph view (4B)

#### 4B: Traceability Graph (React Flow)

- Visualize material genealogy: `;
Material;
→ Batch → Lot`
- Node Types:
  - **Material Node** (green): Material name + qty
  - **Batch Node** (blue): Batch ID
  - **Lot Node** (orange): Lot number + yield
- Edges: Directional arrows showing flow
- Click node → Show details panel (material info, batch details, lot info)

**Example Graph:**

```
Cocoa Powder (200kg) ──┐
Sugar (300kg) ─────────┼──→ B-001 ──→ LOT-B001-01 (980L)
Milk (500L) ───────────┘
```

**Data Model:**

```typescript
type TraceabilityNode = {
  id: string;
  type: "material" | "batch" | "lot";
  data: {
    label: string;
    quantity?: number;
    uom?: string;
    details: Material | Batch | CompletedLot;
  };
};
```

---

## 🗂️ Zustand Store Structure

### Store: `;

useBatchStore`

```;
typescript;
type BatchStore = {
  // State
  batches: Batch[];
  completedLots: CompletedLot[];
  currentOperator: Operator | null;

  // Actions
  setOperator: (operator: Operator) => void;
  startBatch: (batchId: string, operator: string) => void;
  pauseBatch: (batchId: string, reason?: string) => void;
  resumeBatch: (batchId: string) => void;
  completeBatch: (batchId: string, completion: CompletionData) => void;
  resetDemoData: () => void;

  // Filters
  filterLots: (filters: LotFilters) => CompletedLot[];
}
```

**Persist Configuration:**

```;
typescript;
import { persist } from "zustand/middleware";

const useBatchStore = create(
  persist(
    (set, get) => ({
      // store logic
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
```

---

## 🎨 UI Components (shadcn/ui)

**Required Components:**

- `;
Card` - Batch cards
- `;
Button` - Actions
- `;
Badge` - Status indicators
- `;
Dialog` / `;
Sheet` - Completion form
- `;
Table` - Production history
- `;
Input`, `;
Select`, `;
Textarea` - Form fields
- `;
Popover` - Date pickers
- `;
Toast` - Notifications
- `;
Tabs` - Switch between Active Batches / History

**Custom Components:**

- `;
BatchCard` - Displays batch with timer and actions
- `;
CompletionForm` - Modal for batch completion
- `;
TraceabilityGraph` - React Flow wrapper
- `;
OperatorSelector` - Login dropdown

---

## 🔄 Implementation Phases

### Phase 1: Setup & Login (Day 1)

- Initialize Next.js 15 with shadcn/ui
- Setup Zustand with persist middleware
- Create Operator selection screen
- Seed initial batch data

### Phase 2: Active Batches (Day 2)

- Build BatchCard component
- Implement Start/Pause/Resume logic
- Add simple timer (useEffect + setInterval)
- Status transitions and validation

### Phase 3: Batch Completion (Day 3)

- Build CompletionForm with material table
- Lot number auto-generation
- Save completed lots to store
- Toast notifications

### Phase 4: Production History (Day 4)

- Build history table with filters
- Search by lot/product/operator/date
- Pagination if needed

### Phase 5: Traceability Graph (Day 5)

- Setup React Flow
- Build node/edge generators from lot data
- Click-to-detail panel
- Graph layout (dagre or flowchart)

### Phase 6: Polish (Day 6)

- Reset Demo Data button
- Loading states
- Error handling
- Responsive tweaks
- Testing

---

## 📦 Key Implementation Notes

### Timer Implementation (Simple)

```;
typescript;
// In BatchCard component
const [elapsedTime, setElapsedTime] = useState(0);

useEffect(() => {
  if (batch.status === "In Process" && batch.startTime) {
    const interval = setInterval(() => {
      const elapsed = Math.floor(
        (Date.now() - new Date(batch.startTime).getTime()) / 1000
      );
      setElapsedTime(elapsed);
    }, 1000);
    return () => clearInterval(interval);
  }
}, [batch.status, batch.startTime]);

// Display: formatTime(elapsedTime) // HH:MM:SS
```

### Lot Number Generation

```;
typescript;
function generateLotNumber(batchId: string): string {
  const existingLots = completedLots.filter((lot) =>
    lot.lotNumber.startsWith(`LOT-${batchId}`)
  );
  const increment = existingLots.length + 1;
  return `LOT-${batchId}-${String(increment).padStart(2, "0")}`;
}
```

### React Flow Graph Builder

```;
typescript;
function buildTraceabilityGraph(lot: CompletedLot) {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  // Material nodes
  lot.materialsUsed.forEach((material, idx) => {
    nodes.push({
      id: `mat-${idx}`,
      type: "input",
      data: { label: `${material.name}\n${material.actualQty}${material.uom}` },
      position: { x: 0, y: idx * 100 },
    });
    edges.push({
      id: `e-mat${idx}-batch`,
      source: `mat-${idx}`,
      target: "batch",
    });
  });

  // Batch node
  nodes.push({
    id: "batch",
    data: { label: lot.batchId },
    position: { x: 250, y: 100 },
  });

  // Lot node
  nodes.push({
    id: "lot",
    type: "output",
    data: { label: `${lot.lotNumber}\n${lot.actualYield}${lot.uom}` },
    position: { x: 500, y: 100 },
  });

  edges.push({
    id: "e-batch-lot",
    source: "batch",
    target: "lot",
  });

  return { nodes, edges };
}
```

---

## 🚀 Future Enhancements (Nice-to-Have)

### Phase 2 Features:

- Material variance highlighting (actual vs planned with color coding)
- Export traceability as PDF/CSV
- Multi-level genealogy (raw → intermediate → finished)
- Batch scheduling calendar view
- Real-time notifications (WebSocket)
- Audit trail for all actions

### Phase 3 Features (NetSuite Integration):

- API layer to sync with NetSuite Work Orders
- Map local data models to NetSuite schema
- OAuth authentication for NetSuite
- Bi-directional sync (push completions, pull new batches)

### Technical Debt:

- Add unit tests (Vitest)
- E2E tests (Playwright)
- Accessibility improvements (ARIA labels)
- Mobile responsive layout
- Print lot labels (PDF generation)
- Barcode scanning simulation

---

## ✅ Definition of Done

### Core Functionality:

- [ ] Operator can log in with role
- [ ] View all batches with correct status
- [ ] Start/Pause/Resume batches with timer
- [ ] Complete batch and generate lot
- [ ] View production history with filters
- [ ] Visualize traceability graph with React Flow
- [ ] Reset demo data button works
- [ ] Data persists across page refreshes

### Code Quality:

- [ ] TypeScript with strict mode
- [ ] No console errors
- [ ] Proper error handling
- [ ] Clean component structure
- [ ] Zustand store well-organized

### UI/UX:

- [ ] Professional appearance with shadcn/ui
- [ ] Toast notifications for actions
- [ ] Loading states where needed
- [ ] Validation messages for forms
- [ ] Intuitive navigation

---

## 📝 Cursor AI Prompts Guide

### Initial Setup:

```;
Create;
a;
Next.js;
15;
project;
with App Router, TypeScript, Tailwind
CSS, and;
shadcn / ui.Install;
zustand;
and;
zustand;
persist;
middleware.Setup;
basic;
project;
structure;
with
app/(auth) and
app / dashboard;
route;
groups.
```

### Module-by-Module:

```
Build;
the;
Operator;
Selection;
component;
with a dropdown
showing;
operators;
with roles.
Use Zustand
to;
store;
the;
selected;
operator.Create;
the;
operator;
store;
with persist middleware.
```

```
Create;
a;
Batch;
Card;
component;
that;
displays;
batch;
info, status;
badge, timer;
for in-process
batches, and
action;
buttons(Start / Pause / Resume / Complete).Use;
the;
seed;
data;
provided.
```

```
Build;
a;
Batch;
Completion;
Form as a;
shadcn;
Dialog;
with fields for actual yield, scrap,
and a material
table;
showing;
planned;
vs;
actual;
quantities.Auto - generate;
lot;
numbers.
```

```
Create;
a;
Production;
History;
table;
with search/filter by
lot;
number, product, operator, and;
date;
range.Add;
a;
("View Traceability");
button;
for each lot.
```

```
Build a
Traceability;
Graph;
using React;
Flow;
that;
shows;
materials;
→ batch → lot.
Create custom nodes
for each type and enable
click-to-view-details.
```

---

## 🎯 Success Metrics

This demo should showcase:

1. **Clean Architecture** - Well-organized Zustand stores, reusable components
2. **TypeScript Proficiency** - Proper typing, types, type safet= y
3. **Modern React** - Hooks, performance optimization, proper state management
4. **Professional UI** - shadcn/ui components, consistent design
5. **Business Logic** - Proper workflow handling, validation, data relationships
6. **Scalability** - Code structure ready for backend integration

---

**End of Specification**
