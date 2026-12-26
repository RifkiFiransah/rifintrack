import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "danger"
  | "warning"
  | "success"
  | "neutral";

export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-brand text-white shadow-brand hover:bg-brand-hover active:bg-brand-active",
  secondary:
    "border border-primary/25 bg-primary-soft text-primary shadow-sm hover:border-primary/45 hover:bg-primary/20",
  danger:
    "border border-danger/25 bg-danger-soft text-danger shadow-sm hover:border-danger/45 hover:bg-danger/20",
  warning:
    "border border-warning/25 bg-warning-soft text-warning-text shadow-sm hover:border-warning/45 hover:bg-warning/20",
  success:
    "border border-success/25 bg-success-soft text-success-text shadow-sm hover:border-success/45 hover:bg-success/20",
  neutral:
    "border border-border bg-surface-muted text-text-secondary shadow-sm hover:border-border-strong hover:bg-border/60 hover:text-text",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "h-8 gap-1.5 px-3 text-xs",
  md: "h-10 gap-2 px-4 text-sm",
  lg: "h-12 gap-2 px-5 text-sm",
};

export function buttonClassName({
  variant = "primary",
  size = "md",
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return `inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-xl font-semibold transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 ${SIZES[size]} ${VARIANTS[variant]} ${className}`;
}

export function Button({
  className = "",
  variant = "primary",
  size = "md",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button
      {...props}
      className={buttonClassName({ variant, size, className })}
    />
  );
}
