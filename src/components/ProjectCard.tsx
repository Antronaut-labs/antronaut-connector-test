"use client";

import type { Project } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Button from "@/components/ui/button";
import { FolderKanban, FileText, ArrowRight, Calendar } from "lucide-react";
import { format } from "date-fns";

export type ProjectStatus = "active" | "completed" | "on_hold" | "archived";

export interface ProjectCardProps {
  project: Project;
  name?: string;
  description?: string;
  status?: ProjectStatus;
  fileCount?: number;
  onView?: (project: Project) => void;
}

function statusVariant(status: ProjectStatus): "default" | "secondary" | "outline" | "destructive" {
  switch (status) {
    case "active":
      return "default";
    case "completed":
      return "secondary";
    case "on_hold":
      return "outline";
    case "archived":
      return "destructive";
    default:
      return "outline";
  }
}

function statusLabel(status: ProjectStatus): string {
  switch (status) {
    case "active":
      return "Active";
    case "completed":
      return "Completed";
    case "on_hold":
      return "On Hold";
    case "archived":
      return "Archived";
    default:
      return status;
  }
}

export default function ProjectCard({
  project,
  name,
  description,
  status = "active",
  fileCount = 0,
  onView,
}: ProjectCardProps): JSX.Element {
  const title = name ?? `Project ${project.id.slice(0, 8)}`;
  let createdLabel = "";
  try {
    createdLabel = format(new Date(project.created_at), "MMM d, yyyy");
  } catch {
    createdLabel = project.created_at;
  }

  return (
    <Card className="flex h-full flex-col rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-card)] transition-shadow hover:shadow-md">
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)]/10">
            <FolderKanban
              className="h-5 w-5 text-[var(--color-primary)]"
              aria-hidden="true"
            />
          </div>
          <div className="min-w-0">
            <CardTitle className="truncate text-base font-semibold text-[var(--color-fg)]">
              {title}
            </CardTitle>
            <CardDescription className="mt-1 flex items-center gap-1 text-xs text-[var(--color-muted-foreground)]">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              <span>Created {createdLabel}</span>
            </CardDescription>
          </div>
        </div>
        <Badge variant={statusVariant(status)} className="shrink-0">
          {statusLabel(status)}
        </Badge>
      </CardHeader>

      <CardContent className="flex-1">
        <p className="line-clamp-2 text-sm text-[var(--color-muted-foreground)]">
          {description ?? "No description provided for this project yet."}
        </p>
        <div className="mt-4 flex items-center gap-1.5 text-xs text-[var(--color-muted-foreground)]">
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {fileCount} file{fileCount === 1 ? "" : "s"}
          </span>
        </div>
      </CardContent>

      <CardFooter className="pt-0">
        <Button
          variant="outline"
          size="sm"
          className="ml-auto gap-1.5"
          onClick={() => onView?.(project)}
          aria-label={`View project ${title}`}
        >
          View
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </CardFooter>
    </Card>
  );
}