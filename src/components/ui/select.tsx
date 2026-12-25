import type { SelectHTMLAttributes } from "react";

export function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`select-control h-10 w-full cursor-pointer appearance-none rounded-xl border border-border bg-surface py-0 pl-3.5 pr-9 text-sm text-text shadow-sm outline-none transition-all duration-150 hover:border-border-strong focus:border-primary focus:ring-4 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border ${className}`}
    />
  );
}
