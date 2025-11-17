"use client";

import { ChevronDownIcon } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type DatePickerRangeProps = {
  value?: DateRange;
  onChange?: (range: DateRange | undefined) => void;
  placeholder?: string;
  className?: string;
  id?: string;
};

export function DatePickerRange({
  value,
  onChange,
  placeholder = "Pick a date range",
  className,
  id,
}: DatePickerRangeProps) {
  const from = value?.from;
  const to = value?.to;
  const hasFullRange = Boolean(from && to);
  const hasPartialRange = Boolean(from && !to);
  const isEmpty = !from;

  let displayText = placeholder;
  if (hasFullRange && from && to) {
    displayText = `${from.toLocaleDateString()} - ${to.toLocaleDateString()}`;
  } else if (hasPartialRange && from) {
    displayText = `${from.toLocaleDateString()} - ...`;
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          className={cn(
            "h-9 w-full justify-between font-normal",
            isEmpty && "text-muted-foreground",
            className
          )}
          id={id}
          variant="outline"
        >
          {displayText}
          <ChevronDownIcon className="ml-2 h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto overflow-hidden p-0">
        <Calendar mode="range" onSelect={onChange} selected={value} />
      </PopoverContent>
    </Popover>
  );
}
