"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/types";
import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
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
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, FolderKanban, FileText, ArrowRight } from "lucide-react";

const sidebarItems: SidebarItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/projects", active: true },
  { label: "Files", href: "/files" },
  { label: "Settings", href: "/settings" },
];

type ProjectStatus = "active" | "completed" | "archived";

interface ProjectDetails {
  name: string;
  description: string;
  status: ProjectStatus;
  fileCount: number;
  progress: number;
}

const CURRENT_USER_ID = "user_current";

// Demo data scoped to the signed-in user's company. In production this
// would come from a server component / API route filtered by company_id.
const projects: Project[] = [
  { id: "proj_1", user_id: CURRENT_USER_ID, created_at: "2024-01-12T09:00:00Z" },
  { id: "proj_2", user_id: CURRENT_USER_ID, created_at: "2024-02-03T09:00:00Z" },
  { id: "proj_3", user_id: CURRENT_USER_ID, created_at: "2024-03-20T09:00:00Z" },
  { id: "proj_4", user_id: CURRENT_USER_ID, created_at: "2024-04-08T09:00:00Z" },
  { id: "proj_5", user_id: CURRENT_USER_ID, created_at: "2024-05-15T09:00:00Z" },
];

const projectDetails: Record<string, ProjectDetails> = {
  proj_1: {
    name: "Brand Refresh",
    description: "Full visual identity redesign and style guide delivery.",
    status: "active",
    fileCount: 12,
    progress: 68,
  },
  proj_2: {
    name: "Website Rebuild",
    description: "Marketing site migration to a new headless CMS.",
    status: "active",
    fileCount: 8,
    progress: 34,
  },
  proj_3: {
    name: "Q1 Ad Campaign",
    description: "Paid social and display creative for spring launch.",
    status: "completed",
    fileCount: 21,
    progress: 100,
  },
  proj_4: {
    name: "Product Photography",
    description: "Studio shoot deliverables and retouched assets.",
    status: "completed",
    fileCount: 45,
    progress: 100,
  },
  proj_5: {
    name: "Internal Style Guide",
    description: "Legacy documentation, kept for reference only.",
    status: "archived",
    fileCount: 6,
    progress: 100,
  },
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function statusVariant(status: ProjectStatus): "default" | "secondary" | "outline" {
  if (status === "active") return "default";
  if (status === "completed") return "secondary";
  return "outline";
}

export default function ProjectsPage(): JSX.Element {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"all" | ProjectStatus>("all");

  const filtered = useMemo(() => {
    return projects.filter((project) => {
      const details = projectDetails[project.id];
      if (!details) return false;
      if (tab !== "all" && details.status !== tab) return false;
      if (query.trim().length === 0) return true;
      const haystack = `${details.name} ${details.description}`.toLowerCase();
      return haystack.includes(query.trim().toLowerCase());
    });
  }, [query, tab]);

  return (
    <SidebarLayout
      appName="Antronaut"
      items={sidebarItems}
      footer={
        <p className="text-xs text-[var(--color-muted-foreground)]">
          Signed in &middot; your company only
        </p>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-fg)]">
            Projects
          </h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            Everything your team is working on, in one place.
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted-foreground)]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects..."
              className="pl-9"
              aria-label="Search projects"
            />
          </div>

          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="archived">Archived</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <Separator />

        {filtered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <FolderKanban className="h-10 w-10 text-[var(--color-muted-foreground)]" />
              <div className="flex flex-col gap-1">
                <p className="font-medium text-[var(--color-fg)]">No projects found</p>
                <p className="text-sm text-[var(--color-muted-foreground)]">
                  Try adjusting your search or filter.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((project) => {
              const details = projectDetails[project.id];
              return (
                <Card
                  key={project.id}
                  className="flex flex-col justify-between rounded-[var(--radius-md)]"
                >
                  <CardHeader className="gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base">{details.name}</CardTitle>
                      <Badge variant={statusVariant(details.status)}>
                        {details.status}
                      </Badge>
                    </div>
                    <CardDescription>{details.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex items-center justify-between text-xs text-[var(--color-muted-foreground)]">
                      <span className="flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" />
                        {details.fileCount} files
                      </span>
                      <span>Created {formatDate(project.created_at)}</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-xs text-[var(--color-muted-foreground)]">
                        <span>Progress</span>
                        <span>{details.progress}%</span>
                      </div>
                      <Progress value={details.progress} />
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full justify-between"
                      onClick={() => {
                        window.location.href = `/projects/${project.id}`;
                      }}
                    >
                      View project
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </SidebarLayout>
  );
}