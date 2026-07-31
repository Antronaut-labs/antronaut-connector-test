import type { Company } from "@/types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface CompanyBadgeProps {
  company: Company;
  name?: string;
  className?: string;
}

function getInitials(source: string): string {
  const cleaned = source.trim();
  if (!cleaned) return "CO";
  const parts = cleaned.split(/[\s-_]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export default function CompanyBadge({ company, name, className }: CompanyBadgeProps) {
  const displayName = name ?? `Company ${company.id.slice(0, 8)}`;
  const initials = getInitials(name ?? company.id);

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-card)] px-2.5 py-1.5",
        className
      )}
    >
      <Avatar className="h-6 w-6">
        <AvatarFallback className="text-[10px] font-medium">{initials}</AvatarFallback>
      </Avatar>
      <span className="max-w-[10rem] truncate text-sm font-medium text-[var(--color-fg)]">
        {displayName}
      </span>
      <Badge variant="secondary" className="hidden sm:inline-flex">
        Customer
      </Badge>
    </div>
  );
}