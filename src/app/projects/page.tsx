"use client";

import * as React from "react";
import Link from "next/link";
import type { Project } from "@/types";
import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
import DataTable from "@/components/templates/dashboard.data_table";
import type { DataTableColumn } from "@/components/templates/dashboard.data_table";
import StatCardsGrid from "@/components/templates/dashboard.stat_cards_grid";
import type { Stat } from "@/components/templates/dashboard.stat_cards_grid";
import Button from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

type ProjectStatus = "active" | "completed" | "on_hold";

interface ProjectSummary extends Project {
  name: string;
  status: ProjectStatus;
  fileCount: number;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/projects", active: true },
  { label: "Files", href: "/files" },
  { label: "Account", href: "/account" },
];

function seedProjects(): ProjectSummary[] {
  const names = [
    "Brand Refresh",
    "Website Rebuild",
    "Mobile App MVP",
    "Q3 Marketing Site",
    "Internal Tooling",
    "Design System",
  ];
  const statuses: ProjectStatus[] = ["active", "completed", "on_hold"];

  return names.map((name, i) => {
    const daysAgo = (i + 1) * 9;
    const created = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
    return {
      id: `proj_${i + 1}`,
      user_id: "current-user",
      created_at: created.toISOString(),
      name,
      status: statuses[i % statuses.length],
      fileCount: (i * 3 + 2) % 11,
    };
  });
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function statusBadgeVariant(status: ProjectStatus): "default" | "secondary" | "outline" {
  if (status === "active") return "default";
  if (status === "completed") return "secondary";
  return "outline";
}

function statusLabel(status: ProjectStatus): string {
  if (status === "active") return "Active";
  if (status === "completed") return "Completed";
  return "On hold";
}

export default function ProjectsPage(): React.JSX.Element {
  const [allProjects, setAllProjects] = React.useState<ProjectSummary[]>([]);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"all" | ProjectStatus>("all");
  const [view, setView] = React.useState<"table" | "grid">("grid");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [newProjectName, setNewProjectName] = React.useState("");

  React.useEffect(() => {
    setAllProjects(seedProjects());
  }, []);

  const filtered = React.useMemo(() => {
    return allProjects.filter((p) => {
      const matchesQuery = p.name.toLowerCase().includes(query.trim().toLowerCase());
      const matchesStatus = statusFilter === "all" || p.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [allProjects, query, statusFilter]);

  const stats: Stat[] = React.useMemo(() => {
    const active = allProjects.filter((p) => p.status === "active").length;
    const completed = allProjects.filter((p) => p.status === "completed").length;
    const totalFiles = allProjects.reduce((sum, p) => sum + p.fileCount, 0);
    return [
      { label: "Total Projects", value: String(allProjects.length) },
      { label: "Active", value: String(active) },
      { label: "Completed", value: String(completed) },
      { label: "Files", value: String(totalFiles) },
    ];
  }, [allProjects]);

  const columns: DataTableColumn<ProjectSummary>[] = [
    {
      key: "name",
      header: "Project",
      render: (row) => (
        <Link
          href={`/projects/${row.id}`}
          className="font-medium text-[var(--color-fg)] hover:text-[var(--color-primary)] hover:underline"
        >
          {row.name}
        </Link>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge variant={statusBadgeVariant(row.status)}>{statusLabel(row.status)}</Badge>
      ),
    },
    {
      key: "fileCount",
      header: "Files",
      render: (row) => <span>{row.fileCount}</span>,
    },
    {
      key: "created_at",
      header: "Created",
      render: (row) => (
        <span className="text-sm text-[var(--color-muted-foreground)]">
          {formatDate(row.created_at)}
        </span>
      ),
    },
    {
      key: "id",
      header: "",
      render: (row) => (
        <Button variant="outline" size="sm" asChild>
          <Link href={`/projects/${row.id}`}>View</Link>
        </Button>
      ),
    },
  ];

  function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newProjectName.trim();
    if (!trimmed) return;
    const nextId = `proj_${allProjects.length + 1}`;
    const created: ProjectSummary = {
      id: nextId,
      user_id: "current-user",
      created_at: new Date().toISOString(),
      name: trimmed,
      status: "active",
      fileCount: 0,
    };
    setAllProjects((prev) => [created, ...prev]);
    setNewProjectName("");
    setDialogOpen(false);
  }

  return (
    <SidebarLayout
      appName="Antronaut"
      items={SIDEBAR_ITEMS}
      footer={
        <p className="text-xs text-[var(--color-muted-foreground)]">
          Signed in to your company workspace
        </p>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-fg)]">
              Projects
            </h1>
            <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
              Everything your company is working on, in one place.
            </p>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger>
              <Button variant="default" className="w-full sm:w-auto">
                New Project
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form onSubmit={handleCreateProject}>
                <DialogHeader>
                  <DialogTitle>Create a new project</DialogTitle>
                  <DialogDescription>
                    Give your project a name. You can add files and details afterwards.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-2 py-4">
                  <Label htmlFor="new-project-name">Project name</Label>
                  <Input
                    id="new-project-name"
                    placeholder="e.g. Website Redesign"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    autoFocus
                  />
                </div>
                <DialogFooter>
                  <DialogClose>
                    <Button type="button" variant="ghost">
                      Cancel
                    </Button>
                  </DialogClose>
                  <Button type="submit" disabled={!newProjectName.trim()}>
                    Create Project
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <StatCardsGrid stats={stats} />

        <Separator />

        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="w-full md:max-w-sm">
            <Label htmlFor="project-search" className="sr-only">
              Search projects
            </Label>
            <Input
              id="project-search"
              placeholder="Search projects..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Tabs
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v as "all" | ProjectStatus)}
            >
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
                <TabsTrigger value="on_hold">On hold</TabsTrigger>
              </TabsList>
            </Tabs>

            <Tabs value={view} onValueChange={(v) => setView(v as "table" | "grid")}>
              <TabsList>
                <TabsTrigger value="grid">Grid</TabsTrigger>
                <TabsTrigger value="table">Table</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        {view === "table" ? (
          <DataTable
            columns={columns}
            rows={filtered}
            emptyMessage="No projects match your search."
          />
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <p className="text-sm font-medium text-[var(--color-fg)]">No projects found</p>
              <p className="text-sm text-[var(--color-muted-foreground)]">
                Try adjusting your search or filters.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <Card key={project.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{project.name}</CardTitle>
                    <Badge variant={statusBadgeVariant(project.status)}>
                      {statusLabel(project.status)}
                    </Badge>
                  </div>
                  <CardDescription>
                    Created {formatDate(project.created_at)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-sm text-[var(--color-muted-foreground)]">
                    {project.fileCount} file{project.fileCount === 1 ? "" : "s"} attached
                  </p>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" size="sm" className="w-full" asChild>
                    <Link href={`/projects/${project.id}`}>View Project</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </SidebarLayout>
  );
}