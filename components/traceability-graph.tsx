"use client";

import dagre from "@dagrejs/dagre";
import {
  Background,
  BackgroundVariant,
  Controls,
  type Edge,
  Handle,
  type Node,
  Position,
  ReactFlow,
} from "@xyflow/react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { CompletedLot, LotMaterial } from "@/lib/types";
import "@xyflow/react/dist/style.css";
import { format } from "date-fns";
import { InfoIcon } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

type TraceabilityGraphProps = {
  lot: CompletedLot | null;
};

// Discriminated union types for traceability nodes
type MaterialNodeData = {
  label: string;
  material: LotMaterial;
};

type BatchNodeData = {
  label: string;
  batchId: string;
};

type LotNodeData = {
  label: string;
  lot: CompletedLot;
};

type MaterialNodeType = Node & {
  type: "material";
  data: MaterialNodeData;
};

type BatchNodeType = Node & {
  type: "batch";
  data: BatchNodeData;
};

type LotNodeType = Node & {
  type: "lot";
  data: LotNodeData;
};

type TraceabilityNode = MaterialNodeType | BatchNodeType | LotNodeType;

function MaterialNode({ data }: { data: MaterialNodeData }) {
  return (
    <div className="min-w-[180px] rounded-lg border-2 border-green-500 bg-green-50 p-3 shadow-sm">
      <Handle
        className="!bg-green-500"
        position={Position.Left}
        type="target"
      />
      <div className="flex items-start gap-2">
        <InfoIcon className="mt-0.5 size-4 shrink-0 text-green-600" />
        <div className="flex-1">
          <div className="font-semibold text-green-900 text-sm">
            {data.material.name}
          </div>
          <div className="mt-1 text-green-700 text-xs">{data.label}</div>
        </div>
      </div>
      <Handle
        className="!bg-green-500"
        position={Position.Right}
        type="source"
      />
    </div>
  );
}

function BatchNode({ data }: { data: BatchNodeData }) {
  return (
    <div className="min-w-[180px] rounded-lg border-2 border-blue-500 bg-blue-50 p-3 shadow-sm">
      <Handle className="!bg-blue-500" position={Position.Left} type="target" />
      <div className="flex items-center gap-2">
        <div className="size-2 shrink-0 rounded-full bg-blue-500" />
        <div className="font-semibold text-blue-900 text-sm">{data.label}</div>
      </div>
      <Handle
        className="!bg-blue-500"
        position={Position.Right}
        type="source"
      />
    </div>
  );
}

function LotNode({ data }: { data: LotNodeData }) {
  return (
    <div className="min-w-[180px] rounded-lg border-2 border-orange-500 bg-orange-50 p-3 shadow-sm">
      <Handle
        className="!bg-orange-500"
        position={Position.Left}
        type="target"
      />
      <div className="flex items-start gap-2">
        <div className="mt-1.5 size-2 shrink-0 rounded-full bg-orange-500" />
        <div className="flex-1">
          <div className="font-semibold text-orange-900 text-sm">
            {data.lot.lotNumber}
          </div>
          <div className="mt-1 text-orange-700 text-xs">{data.label}</div>
        </div>
      </div>
      <Handle
        className="!bg-orange-500"
        position={Position.Right}
        type="source"
      />
    </div>
  );
}

// Node types for React Flow
// Note: These node types ("material", "batch", "lot") intentionally differ from
// the example in docs/main.md which uses "input" and "output" types.
// The current implementation uses semantic node types that better represent
// the actual traceability entities in the manufacturing domain.
const nodeTypes = {
  material: MaterialNode,
  batch: BatchNode,
  lot: LotNode,
};

function buildTraceabilityGraph(lot: CompletedLot): {
  nodes: TraceabilityNode[];
  edges: Edge[];
} {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: "LR", nodesep: 80, ranksep: 150 });

  const nodes: TraceabilityNode[] = [];
  const edges: Edge[] = [];

  // Create material nodes
  lot.materialsUsed.forEach((material, idx) => {
    const nodeId = `material-${idx}`;
    const label = `${material.name}\n${material.actualQty} ${material.uom}`;
    const materialNode: MaterialNodeType = {
      id: nodeId,
      type: "material",
      position: { x: 0, y: idx * 120 },
      data: { label, material },
    };
    nodes.push(materialNode);
    dagreGraph.setNode(nodeId, { width: 180, height: 80 });
  });

  // Create batch node
  const batchNodeId = "batch";
  const batchY =
    lot.materialsUsed.length > 0
      ? ((lot.materialsUsed.length - 1) * 120) / 2
      : 0;
  const batchNode: BatchNodeType = {
    id: batchNodeId,
    type: "batch",
    position: { x: 300, y: batchY },
    data: { label: lot.batchId, batchId: lot.batchId },
  };
  nodes.push(batchNode);
  dagreGraph.setNode(batchNodeId, { width: 180, height: 80 });

  // Create lot node
  const lotNodeId = "lot";
  const lotNode: LotNodeType = {
    id: lotNodeId,
    type: "lot",
    position: { x: 600, y: batchY },
    data: { label: `${lot.lotNumber}\n${lot.actualYield} ${lot.uom}`, lot },
  };
  nodes.push(lotNode);
  dagreGraph.setNode(lotNodeId, { width: 180, height: 80 });

  // Create edges: materials → batch
  lot.materialsUsed.forEach((_, idx) => {
    const sourceId = `material-${idx}`;
    const targetId = batchNodeId;
    edges.push({
      id: `e-mat${idx}-batch`,
      source: sourceId,
      target: targetId,
      animated: true,
      markerEnd: { type: "arrowclosed" },
      style: { stroke: "#94a3b8", strokeWidth: 2 },
    });
    dagreGraph.setEdge(sourceId, targetId);
  });

  // Create edge: batch → lot
  edges.push({
    id: "e-batch-lot",
    source: batchNodeId,
    target: lotNodeId,
    animated: true,
    markerEnd: { type: "arrowclosed" },
    style: { stroke: "#94a3b8", strokeWidth: 2 },
  });
  dagreGraph.setEdge(batchNodeId, lotNodeId);

  // Apply dagre layout
  dagre.layout(dagreGraph);

  // Update node positions from dagre layout
  for (const node of nodes) {
    const nodeWithPosition = dagreGraph.node(node.id);
    if (nodeWithPosition) {
      node.position = {
        x: nodeWithPosition.x - 90,
        y: nodeWithPosition.y - 40,
      };
    }
  }

  return { nodes, edges };
}

export function TraceabilityGraph({ lot }: TraceabilityGraphProps) {
  const [selectedNode, setSelectedNode] = useState<TraceabilityNode | null>(
    null
  );
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const { nodes, edges } = useMemo((): {
    nodes: TraceabilityNode[];
    edges: Edge[];
  } => {
    if (!lot) {
      return { nodes: [], edges: [] };
    }
    return buildTraceabilityGraph(lot);
  }, [lot]);

  const onNodeClick = useCallback(
    (_event: React.MouseEvent, node: TraceabilityNode) => {
      setSelectedNode(node);
      setIsSheetOpen(true);
    },
    []
  );

  if (!lot) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          No lot data available
        </CardContent>
      </Card>
    );
  }

  if (lot.materialsUsed.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          No materials data available for this lot
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardContent>
          <div className="h-[600px] w-full">
            <ReactFlow
              edges={edges}
              elementsSelectable={true}
              fitView
              nodes={nodes}
              nodesConnectable={false}
              nodesDraggable={true}
              nodeTypes={nodeTypes}
              onNodeClick={onNodeClick}
            >
              <Background variant={BackgroundVariant.Dots} />
              <Controls />
            </ReactFlow>
          </div>
        </CardContent>
      </Card>

      <Sheet onOpenChange={setIsSheetOpen} open={isSheetOpen}>
        <SheetContent className="overflow-y-auto" side="right">
          <SheetHeader>
            <SheetTitle>
              {selectedNode?.type === "material" && "Material Details"}
              {selectedNode?.type === "batch" && "Batch Details"}
              {selectedNode?.type === "lot" && "Lot Details"}
            </SheetTitle>
          </SheetHeader>

          <div className="mt-6 space-y-4">
            {selectedNode?.type === "material" &&
              selectedNode.data.material && (
                <div className="space-y-3">
                  <div>
                    <div className="text-muted-foreground text-sm">
                      Material Name
                    </div>
                    <div className="font-semibold text-base">
                      {selectedNode.data.material.name}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-sm">
                      Planned Quantity
                    </div>
                    <div className="font-medium text-base">
                      {selectedNode.data.material.plannedQty}{" "}
                      {selectedNode.data.material.uom}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-sm">
                      Actual Quantity
                    </div>
                    <div className="font-medium text-base">
                      {selectedNode.data.material.actualQty}{" "}
                      {selectedNode.data.material.uom}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-sm">
                      Unit of Measure
                    </div>
                    <div className="font-medium text-base">
                      {selectedNode.data.material.uom}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-sm">
                      Variance
                    </div>
                    <div
                      className={`font-medium text-base ${
                        selectedNode.data.material.actualQty -
                          selectedNode.data.material.plannedQty >=
                        0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {selectedNode.data.material.actualQty -
                        selectedNode.data.material.plannedQty >=
                      0
                        ? "+"
                        : ""}
                      {selectedNode.data.material.actualQty -
                        selectedNode.data.material.plannedQty}{" "}
                      {selectedNode.data.material.uom}
                    </div>
                  </div>
                </div>
              )}

            {selectedNode?.type === "batch" && selectedNode.data.batchId && (
              <div className="space-y-3">
                <div>
                  <div className="text-muted-foreground text-sm">Batch ID</div>
                  <div className="font-semibold text-base">
                    {selectedNode.data.batchId}
                  </div>
                </div>
                {lot && (
                  <>
                    <div>
                      <div className="text-muted-foreground text-sm">
                        Product
                      </div>
                      <div className="font-medium text-base">{lot.product}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground text-sm">
                        Status
                      </div>
                      <Badge variant="outline">Completed</Badge>
                    </div>
                  </>
                )}
              </div>
            )}

            {selectedNode?.type === "lot" && selectedNode.data.lot && (
              <div className="space-y-3">
                <div>
                  <div className="text-muted-foreground text-sm">
                    Lot Number
                  </div>
                  <div className="font-semibold text-base">
                    {selectedNode.data.lot.lotNumber}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground text-sm">Product</div>
                  <div className="font-medium text-base">
                    {selectedNode.data.lot.product}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground text-sm">
                    Actual Yield
                  </div>
                  <div className="font-medium text-base">
                    {selectedNode.data.lot.actualYield}{" "}
                    {selectedNode.data.lot.uom}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground text-sm">
                    Scrap Quantity
                  </div>
                  <div className="font-medium text-base">
                    {selectedNode.data.lot.scrapQty} {selectedNode.data.lot.uom}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground text-sm">
                    Completed At
                  </div>
                  <div className="font-medium text-base">
                    {format(
                      new Date(selectedNode.data.lot.completedAt),
                      "MMM dd, yyyy HH:mm"
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground text-sm">Operator</div>
                  <div className="font-medium text-base">
                    {selectedNode.data.lot.operator}
                  </div>
                </div>
                {selectedNode.data.lot.notes && (
                  <div>
                    <div className="text-muted-foreground text-sm">Notes</div>
                    <div className="font-medium text-base">
                      {selectedNode.data.lot.notes}
                    </div>
                  </div>
                )}
                <div>
                  <div className="mb-2 text-muted-foreground text-sm">
                    Materials Used
                  </div>
                  <div className="overflow-hidden rounded-lg border">
                    <table className="w-full text-sm">
                      <thead className="bg-muted">
                        <tr>
                          <th className="px-3 py-2 text-left font-semibold">
                            Material
                          </th>
                          <th className="px-3 py-2 text-left font-semibold">
                            Planned
                          </th>
                          <th className="px-3 py-2 text-left font-semibold">
                            Actual
                          </th>
                          <th className="px-3 py-2 text-left font-semibold">
                            UoM
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedNode.data.lot.materialsUsed.map((material) => (
                          <tr className="border-t" key={material.id}>
                            <td className="px-3 py-2">{material.name}</td>
                            <td className="px-3 py-2">{material.plannedQty}</td>
                            <td className="px-3 py-2">{material.actualQty}</td>
                            <td className="px-3 py-2">{material.uom}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
