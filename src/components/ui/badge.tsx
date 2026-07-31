import * as React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  /** Alias of "default". */
  | "primary"
  | "secondary"
  | "outline"
  | "destructive"
  /** Alias of "destructive". */
  | "danger"
  | "success"
  | "warning";

const VARIANTS: Record<BadgeVariant, string> = {
  default: "bg-[var(--color-primary)] text-[var(--color-primary-fg,#fff)]",
  primary: "bg-[var(--color-primary)] text-[var(--color-primary-fg,#fff)]",
  secondary: "bg-[var(--color-muted)] text-[var(--color-fg)]",
  outline: "border border-[var(--color-border)] text-[var(--color-fg)]",
  destructive: "bg-[var(--color-danger,#dc2626)] text-white",
  danger: "bg-[var(--color-danger,#dc2626)] text-white",
  success: "bg-[var(--color-success,#16a34a)] text-white",
  warning: "bg-[var(--color-warning,#d97706)] text-white",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}

export { Badge };
