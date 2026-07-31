"use client";

import * as React from "react";
import Link from "next/link";
import { FolderKanban, Files, Calendar, ArrowRight } from "lucide-react";
import type { Project } from "@/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Button from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";

export type ProjectStatus = "active" | "completed" | "on_hold" | "archived";

export interface ProjectCardProps {
  project: Project;
  name: string;
  description?: string;
  status?: ProjectStatus;
  fileCount?: number;
  progress?: number;
  href?: string;
}

function statusBadgeVariant(status: ProjectStatus): "default" | "secondary" | "outline" | "destructive" {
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

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function ProjectCard({
  project,
  name,
  description,
  status = "active",
  fileCount = 0,
  progress,
  href,
}: ProjectCardProps): JSX.Element {
  const link = href ?? `/projects/${project.id}`;

  return (
    <Card className="flex h-full flex-col rounded-[var(--radius-md)] border-[var(--color-border)] bg-[var(--color-card)] transition-shadow hover:shadow-md">
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
            <FolderKanban className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <CardTitle className="truncate text-base font-semibold text-[var(--color-fg)]">
              {name}
            </CardTitle>
            {description ? (
              <CardDescription className="mt-1 line-clamp-2 text-sm text-[var(--color-muted-foreground)]">
                {description}
              </CardDescription>
            ) : null}
          </div>
        </div>
        <Badge variant={statusBadgeVariant(status)} className="shrink-0">
          {statusLabel(status)}
        </Badge>
      </CardHeader>

      <CardContent className="flex-1 space-y-4">
        {typeof progress === "number" ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[var(--color-muted-foreground)]">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} max={100} />
          </div>
        ) : null}

        <Separator />

        <div className="flex items-center justify-between text-xs text-[var(--color-muted-foreground)]">
          <div className="flex items-center gap-1.5">
            <Files className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {fileCount} {fileCount === 1 ? "file" : "files"}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{formatDate(project.created_at)}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter>
        <Button variant="outline" size="sm" asChild className="w-full justify-between">
          <Link href={link} aria-label={`Open project ${name}`}>
            View project
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}