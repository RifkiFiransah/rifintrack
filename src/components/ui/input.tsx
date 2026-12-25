import type { ComponentPropsWithRef } from "react";

export function Input({ className = "", ...props }: ComponentPropsWithRef<"input">) {
  return (
    <input
      {...props}
      className={`h-10 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-text shadow-sm outline-none transition-all duration-150 placeholder:text-text-muted hover:border-border-strong focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border ${className}`}
    />
  );
}
