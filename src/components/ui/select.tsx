"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * A native <select> under a shadcn-compatible compound API. SelectTrigger /
 * SelectValue describe the closed state and SelectItem supplies the options;
 * rendering through the platform control keeps keyboard, mobile and
 * screen-reader behaviour correct for free.
 */

interface SelectContextValue {
  value: string;
  setValue: (v: string) => void;
  placeholder: string;
  setPlaceholder: (v: string) => void;
}
const SelectContext = React.createContext<SelectContextValue | null>(null);

export interface SelectProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  name?: string;
  children?: React.ReactNode;
}

function collectItems(children: React.ReactNode): { value: string; label: React.ReactNode }[] {
  const out: { value: string; label: React.ReactNode }[] = [];
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    const props = child.props as { value?: string; children?: React.ReactNode };
    if ((child.type as { displayName?: string })?.displayName === "SelectItem" && props.value !== undefined) {
      out.push({ value: props.value, label: props.children });
      return;
    }
    if (props.children) out.push(...collectItems(props.children));
  });
  return out;
}

function findPlaceholder(children: React.ReactNode): string {
  let found = "";
  React.Children.forEach(children, (child) => {
    if (found || !React.isValidElement(child)) return;
    const props = child.props as { placeholder?: string; children?: React.ReactNode };
    if ((child.type as { displayName?: string })?.displayName === "SelectValue" && props.placeholder) {
      found = props.placeholder;
      return;
    }
    if (props.children) {
      const nested = findPlaceholder(props.children);
      if (nested) found = nested;
    }
  });
  return found;
}

function Select({ value, defaultValue = "", onValueChange, disabled, name, children }: SelectProps) {
  const [internal, setInternal] = React.useState(defaultValue);
  const current = value ?? internal;
  const items = collectItems(children);
  const placeholder = findPlaceholder(children);

  const setValue = React.useCallback(
    (v: string) => {
      if (value === undefined) setInternal(v);
      onValueChange?.(v);
    },
    [value, onValueChange],
  );

  return (
    <SelectContext.Provider
      value={{ value: current, setValue, placeholder, setPlaceholder: () => {} }}
    >
      <div className="relative">
        <select
          name={name}
          disabled={disabled}
          value={current}
          onChange={(e) => setValue(e.target.value)}
          className={cn(
            "flex h-10 w-full appearance-none rounded-[var(--radius-md,0.5rem)] border border-[var(--color-border)]",
            "bg-transparent px-3 py-2 text-sm text-[var(--color-fg)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {items.map((item) => (
            <option key={item.value} value={item.value}>
              {typeof item.label === "string" ? item.label : item.value}
            </option>
          ))}
        </select>
      </div>
    </SelectContext.Provider>
  );
}

/** Structural only — the native control above renders the closed state. */
function SelectTrigger({ children }: React.HTMLAttributes<HTMLDivElement>) {
  return <>{children}</>;
}
SelectTrigger.displayName = "SelectTrigger";

function SelectValue({ placeholder }: { placeholder?: string }) {
  return <>{placeholder ?? null}</>;
}
SelectValue.displayName = "SelectValue";

function SelectContent({ children }: React.HTMLAttributes<HTMLDivElement>) {
  return <>{children}</>;
}
SelectContent.displayName = "SelectContent";

function SelectItem({ children }: { value: string; children?: React.ReactNode }) {
  return <>{children}</>;
}
SelectItem.displayName = "SelectItem";

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem };
