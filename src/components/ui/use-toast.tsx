"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface Toast {
  id: string;
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
}

interface ToastContextValue {
  toasts: Toast[];
  toast: (t: Omit<Toast, "id">) => void;
  dismiss: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

/** Wrap the app (or a subtree) to enable useToast(). */
function ToastProvider({ children }: { children?: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = React.useCallback(
    (t: Omit<Toast, "id">) => {
      const id = Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev, { ...t, id }]);
      setTimeout(() => dismiss(id), 5000);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ toasts, toast, dismiss }}>
      {children}
      <Toaster />
    </ToastContext.Provider>
  );
}

function Toaster() {
  const ctx = React.useContext(ToastContext);
  if (!ctx || ctx.toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2" role="region" aria-live="polite">
      {ctx.toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "min-w-[16rem] rounded-[var(--radius-md,0.5rem)] border p-4 shadow-lg",
            "bg-[var(--color-surface,var(--color-bg))]",
            t.variant === "destructive"
              ? "border-[var(--color-danger,#dc2626)]"
              : "border-[var(--color-border)]",
          )}
        >
          {t.title ? <p className="text-sm font-semibold">{t.title}</p> : null}
          {t.description ? <p className="text-sm opacity-70">{t.description}</p> : null}
        </div>
      ))}
    </div>
  );
}

/**
 * Returns a no-op-safe toaster. Outside a ToastProvider the call is ignored
 * rather than throwing — a missing provider should not crash a page.
 */
function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  return (
    ctx ?? {
      toasts: [],
      toast: () => {},
      dismiss: () => {},
    }
  );
}

export { ToastProvider, Toaster, useToast };
