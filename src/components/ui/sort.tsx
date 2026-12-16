"use client";

import { useState } from "react";
import { ArrowUpDown } from "lucide-react";
import { Select } from "@/components/ui/select";

export type SortOption<T> = {
  value: string;
  label: string;
  compare?: (a: T, b: T) => number;
};

export function compareText(a: string, b: string) {
  return a.localeCompare(b, "id", { sensitivity: "base" });
}

export function useSorted<T>(
  items: T[],
  options: SortOption<T>[],
  initialValue: string,
) {
  const [sortValue, setSortValue] = useState(initialValue);
  const active = options.find((option) => option.value === sortValue);
  const sorted = active?.compare ? [...items].sort(active.compare) : items;
  return { sorted, sortValue, setSortValue };
}

export function SortSelect<T>({
  options,
  value,
  onChange,
  ariaLabel = "Urutkan data",
}: {
  options: SortOption<T>[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <ArrowUpDown
        className="h-4 w-4 shrink-0 text-text-muted"
        aria-hidden="true"
      />
      <Select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={ariaLabel}
        className="h-9 w-auto min-w-40 text-xs"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </div>
  );
}
