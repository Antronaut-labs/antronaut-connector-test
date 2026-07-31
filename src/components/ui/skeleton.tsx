import * as React from "react";
import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-[var(--radius-md,0.5rem)] bg-[var(--color-muted)]", className)}
      {...props}
    />
  );
}

export { Skeleton };
