import * as React from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "default"
  /** Alias of "default" — generated code reaches for this name constantly. */
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "link"
  | "destructive"
  /** Alias of "destructive". */
  | "danger";
export type ButtonSize = "default" | "sm" | "lg" | "icon";

const VARIANTS: Record<ButtonVariant, string> = {
  default:
    "bg-[var(--color-primary)] text-[var(--color-primary-fg,#fff)] hover:opacity-90",
  primary:
    "bg-[var(--color-primary)] text-[var(--color-primary-fg,#fff)] hover:opacity-90",
  secondary:
    "bg-[var(--color-muted)] text-[var(--color-fg)] hover:opacity-90",
  outline:
    "border border-[var(--color-border)] bg-transparent text-[var(--color-fg)] hover:bg-[var(--color-muted)]",
  ghost: "bg-transparent text-[var(--color-fg)] hover:bg-[var(--color-muted)]",
  link: "bg-transparent text-[var(--color-primary)] underline-offset-4 hover:underline",
  destructive: "bg-[var(--color-danger,#dc2626)] text-white hover:opacity-90",
  danger: "bg-[var(--color-danger,#dc2626)] text-white hover:opacity-90",
};

const SIZES: Record<ButtonSize, string> = {
  default: "h-10 px-4 py-2 text-sm",
  sm: "h-9 px-3 text-sm",
  lg: "h-11 px-6 text-base",
  icon: "h-10 w-10",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Render the single child element instead of a <button>. */
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
    const classes = cn(
      "inline-flex items-center justify-center gap-2 rounded-[var(--radius-md,0.5rem)] font-medium transition-colors",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2",
      "disabled:pointer-events-none disabled:opacity-50",
      VARIANTS[variant],
      SIZES[size],
      className,
    );

    if (asChild && React.isValidElement(props.children)) {
      const child = props.children as React.ReactElement<{ className?: string }>;
      return React.cloneElement(child, {
        className: cn(classes, child.props.className),
      });
    }

    return <button ref={ref} className={classes} {...props} />;
  },
);
Button.displayName = "Button";

export { Button };
export default Button;
