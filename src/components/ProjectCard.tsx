import type { Project } from "@/types";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Button from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { FolderOpen, FileText, ArrowRight } from "lucide-react";

export type ProjectStatus = "active" | "completed" | "on_hold" | "archived";

export interface ProjectCardProps {
  project: Project;
  name?: string;
  description?: string;
  status?: ProjectStatus;
  fileCount?: number;
  progress?: number;
  href?: string;
}

const STATUS_LABEL: Record<ProjectStatus, string> = {
  active: "Active",
  completed: "Completed",
  on_hold: "On Hold",
  archived: "Archived",
};

const STATUS_VARIANT: Record<ProjectStatus, "default" | "secondary" | "outline" | "destructive"> = {
  active: "default",
  completed: "secondary",
  on_hold: "outline",
  archived: "destructive",
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function ProjectCard({
  project,
  name = "Untitled Project",
  description = "No description provided for this project.",
  status = "active",
  fileCount = 0,
  progress,
  href,
}: ProjectCardProps): JSX.Element {
  const detailHref = href ?? `/projects/${project.id}`;

  return (
    <Card className="flex h-full flex-col rounded-[var(--radius-md)] border-[var(--color-border)] bg-[var(--color-card)] shadow-[var(--shadow-sm)] transition-shadow hover:shadow-[var(--shadow-md)]">
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
            <FolderOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <CardTitle className="text-base font-semibold text-[var(--color-fg)]">{name}</CardTitle>
            <CardDescription className="mt-1 text-xs text-[var(--color-muted-foreground)]">
              Created {formatDate(project.created_at)}
            </CardDescription>
          </div>
        </div>
        <Badge variant={STATUS_VARIANT[status]} className="shrink-0">
          {STATUS_LABEL[status]}
        </Badge>
      </CardHeader>

      <CardContent className="flex-1 space-y-4">
        <p className="text-sm leading-relaxed text-[var(--color-muted-foreground)] line-clamp-2">
          {description}
        </p>

        {typeof progress === "number" && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[var(--color-muted-foreground)]">
              <span>Progress</span>
              <span className="font-medium text-[var(--color-fg)]">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} max={100} />
          </div>
        )}

        <Separator />

        <div className="flex items-center gap-2 text-xs text-[var(--color-muted-foreground)]">
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {fileCount} {fileCount === 1 ? "file" : "files"}
          </span>
        </div>
      </CardContent>

      <CardFooter>
        <Button variant="outline" size="sm" asChild className="w-full justify-between">
          <Link href={detailHref} aria-label={`View project ${name}`}>
            View Project
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}