import type { Company } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CompanyBadgeProps {
  company: Company;
  className?: string;
}

function getCompanyLabel(company: Company): string {
  return `Company #${company.id.slice(0, 8)}`;
}

function getCompanyInitials(company: Company): string {
  const clean = company.id.replace(/[^a-zA-Z0-9]/g, "");
  return clean.slice(0, 2).toUpperCase() || "CO";
}

export default function CompanyBadge({ company, className }: CompanyBadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-card)] px-2 py-1",
        className
      )}
    >
      <Avatar className="h-6 w-6">
        <AvatarFallback className="text-[10px]">
          {getCompanyInitials(company)}
        </AvatarFallback>
      </Avatar>
      <div className="flex items-center gap-1.5">
        <Building2
          className="h-3.5 w-3.5 text-[var(--color-muted-foreground)]"
          aria-hidden="true"
        />
        <span className="text-sm font-medium text-[var(--color-fg)]">
          {getCompanyLabel(company)}
        </span>
      </div>
      <Badge variant="outline" className="ml-1">
        Active
      </Badge>
    </div>
  );
}