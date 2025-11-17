"use client";

import { format } from "date-fns";
import { useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";
import { toast } from "sonner";
import { DatePickerRange } from "@/components/custom/date-picker";
import { TraceabilityGraph } from "@/components/traceability-graph";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useBatchStore } from "@/lib/store/useBatchStore";
import type { CompletedLot, LotFilters } from "@/lib/types";

export function HistoryTable() {
  const [lotNumberFilter, setLotNumberFilter] = useState<string>("");
  const [productFilter, setProductFilter] = useState<string>("");
  const [operatorFilter, setOperatorFilter] = useState<string>("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedLot, setSelectedLot] = useState<CompletedLot | null>(null);
  const [error, setError] = useState<string | null>(null);

  const myState = useBatchStore.getState();
  const { completedLots, filterLots } = myState;

  // const { completedLots, filterLots } = useBatchStore(
  //   (state) => ({
  //     completedLots: state.completedLots,
  //     filterLots: state.filterLots,
  //   }),
  //   shallow
  // )

  const filteredLots = useMemo(() => {
    try {
      setError(null);
      const filters: LotFilters = {
        lotNumber: lotNumberFilter || undefined,
        product: productFilter || undefined,
        operator: operatorFilter || undefined,
        dateFrom: dateRange?.from
          ? format(dateRange.from, "yyyy-MM-dd")
          : undefined,
        dateTo: dateRange?.to ? format(dateRange.to, "yyyy-MM-dd") : undefined,
      };
      return filterLots(filters);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to filter lots";
      setError(errorMessage);
      console.error("Error filtering lots:", err);
      return [];
    }
  }, [lotNumberFilter, productFilter, operatorFilter, dateRange, filterLots]);

  const uniqueProducts = useMemo(
    () => Array.from(new Set(completedLots.map((lot) => lot.product))),
    [completedLots]
  );

  const uniqueOperators = useMemo(
    () => Array.from(new Set(completedLots.map((lot) => lot.operator))),
    [completedLots]
  );

  const handleClearFilters = () => {
    setLotNumberFilter("");
    setProductFilter("");
    setOperatorFilter("");
    setDateRange(undefined);
  };

  const handleViewTraceability = (lot: CompletedLot) => {
    setSelectedLot(lot);
    setIsDialogOpen(true);
    toast.info("Loading traceability graph...");
  };

  const handleRetry = () => {
    setError(null);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>
            Production History
            {filteredLots.length !== completedLots.length && (
              <span className="ml-2 font-normal text-muted-foreground">
                ({filteredLots.length} of {completedLots.length})
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <Input
              className="h-9 w-full max-w-96"
              onChange={(e) => setLotNumberFilter(e.target.value)}
              placeholder="Lot #"
              type="text"
              value={lotNumberFilter}
            />

            <Select
              onValueChange={(value) => {
                setProductFilter(value === "all" ? "" : value);
              }}
              value={productFilter}
            >
              <SelectTrigger className="h-9">
                <SelectValue placeholder="All Products" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                {uniqueProducts.map((product) => (
                  <SelectItem key={product} value={product}>
                    {product}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              onValueChange={(value) => {
                setOperatorFilter(value === "all" ? "" : value);
              }}
              value={operatorFilter}
            >
              <SelectTrigger className="h-9">
                <SelectValue placeholder="All Operators" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Operators</SelectItem>
                {uniqueOperators.map((operator) => (
                  <SelectItem key={operator} value={operator}>
                    {operator}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <DatePickerRange
              className="h-9 w-full max-w-xs"
              id="date-range-filter"
              onChange={setDateRange}
              placeholder="Date range"
              value={dateRange}
            />
            <Button
              className="h-9"
              onClick={handleClearFilters}
              variant="outline"
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {error && (
            <div className="border-b p-4">
              <div className="flex items-center justify-between">
                <p className="text-destructive text-sm">{error}</p>
                <Button onClick={handleRetry} size="sm" variant="outline">
                  Retry
                </Button>
              </div>
            </div>
          )}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">Lot Number</TableHead>
                  <TableHead className="font-semibold">Product</TableHead>
                  <TableHead className="font-semibold">Yield</TableHead>
                  <TableHead className="font-semibold">Scrap</TableHead>
                  <TableHead className="font-semibold">
                    Completed Date
                  </TableHead>
                  <TableHead className="font-semibold">Operator</TableHead>
                  <TableHead className="font-semibold">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLots.length === 0 ? (
                  <TableRow>
                    <TableCell
                      className="py-8 text-center text-muted-foreground"
                      colSpan={7}
                    >
                      {lotNumberFilter ||
                      productFilter ||
                      operatorFilter ||
                      dateRange?.from ||
                      dateRange?.to
                        ? "No lots match the current filters. Try clearing filters to see all completed lots."
                        : "No completed lots found"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredLots.map((lot) => (
                    <TableRow
                      className="even:bg-muted/20 hover:bg-muted/50"
                      key={lot.lotNumber}
                    >
                      <TableCell className="px-4 py-3 font-medium">
                        {lot.lotNumber}
                      </TableCell>
                      <TableCell className="px-4 py-3">{lot.product}</TableCell>
                      <TableCell className="px-4 py-3">
                        {lot.actualYield} {lot.uom}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-muted-foreground">
                        {lot.scrapQty} {lot.uom}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-muted-foreground">
                        {format(
                          new Date(lot.completedAt),
                          "MMM dd, yyyy HH:mm"
                        )}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-muted-foreground">
                        {lot.operator}
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <Button
                          onClick={() => handleViewTraceability(lot)}
                          size="sm"
                          variant="outline"
                        >
                          View Traceability
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog
        onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setSelectedLot(null);
          }
        }}
        open={isDialogOpen}
      >
        <DialogContent className="max-w-7xl!">
          <DialogHeader>
            <DialogTitle>
              Traceability Graph - {selectedLot?.lotNumber}
            </DialogTitle>
          </DialogHeader>
          {selectedLot ? (
            <TraceabilityGraph lot={selectedLot} />
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              No lot selected
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
