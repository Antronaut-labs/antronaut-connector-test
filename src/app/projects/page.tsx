"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/types";
import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
import StatCardsGrid from "@/components/templates/dashboard.stat_cards_grid";
import type { Stat } from "@/components/templates/dashboard.stat_cards_grid";
import DataTable from "@/components/templates/dashboard.data_table";
import type { DataTableColumn } from "@/components/templates/dashboard.data_table";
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
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

type ProjectStatus = "active" | "completed" | "archived";

interface ProjectRecord extends Project {
  name: string;
  status: ProjectStatus;
  description: string;
  fileCount: number;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/projects", active: true },
  { label: "Files", href: "/files" },
  { label: "Account", href: "/account" },
];

const MOCK_PROJECTS: ProjectRecord[] = [
  {
    id: "proj_001",
    user_id: "usr_001",
    created_at: "2024-01-12T09:00:00.000Z",
    name: "Brand Refresh",
    status: "active",
    description: "Logo, style guide, and marketing collateral redesign.",
    fileCount: 12,
  },
  {
    id: "proj_002",
    user_id: "usr_001",
    created_at: "2023-11-03T09:00:00.000Z",
    name: "Website Rebuild",
    status: "completed",
    description: "Full marketing site rebuild on the new design system.",
    fileCount: 34,
  },
  {
    id: "proj_003",
    user_id: "usr_001",
    created_at: "2024-03-21T09:00:00.000Z",
    name: "Q3 Product Launch",
    status: "active",
    description: "Assets and documentation for the Q3 product launch.",
    fileCount: 8,
  },
  {
    id: "proj_004",
    user_id: "usr_001",
    created_at: "2023-06-15T09:00:00.000Z",
    name: "Legacy Migration",
    status: "archived",
    description: "Historical migration project, retained for records.",
    fileCount: 21,
  },
  {
    id: "proj_005",
    user_id: "usr_001",
    created_at: "2024-05-02T09:00:00.000Z",
    name: "Customer Portal",
    status: "active",
    description: "Private portal build-out for company stakeholders.",
    fileCount: 5,
  },
];

function statusVariant(status: ProjectStatus): "default" | "secondary" | "outline" {
  switch (status) {
    case "active":
      return "default";
    case "completed":
      return "secondary";
    case "archived":
    default:
      return "outline";
  }
}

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

type FilterTab = "all" | ProjectStatus;
type ViewMode = "grid" | "table";

export default function ProjectsPage(): JSX.Element {
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<FilterTab>("all");
  const [view, setView] = useState<ViewMode>("grid");

  const filtered = useMemo(() => {
    return MOCK_PROJECTS.filter((project) => {
      const matchesTab = tab === "all" || project.status === tab;
      const matchesQuery =
        query.trim().length === 0 ||
        project.name.toLowerCase().includes(query.trim().toLowerCase()) ||
        project.description.toLowerCase().includes(query.trim().toLowerCase());
      return matchesTab && matchesQuery;
    });
  }, [query, tab]);

  const stats: Stat[] = useMemo(() => {
    const total = MOCK_PROJECTS.length;
    const active = MOCK_PROJECTS.filter((p) => p.status === "active").length;
    const completed = MOCK_PROJECTS.filter((p) => p.status === "completed").length;
    const files = MOCK_PROJECTS.reduce((sum, p) => sum + p.fileCount, 0);

    return [
      { label: "Total Projects", value: String(total) },
      { label: "Active", value: String(active), delta: { value: "+2 this month", positive: true } },
      { label: "Completed", value: String(completed) },
      { label: "Total Files", value: String(files) },
    ];
  }, []);

  const columns: DataTableColumn<ProjectRecord>[] = [
    { key: "name", header: "Project" },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge variant={statusVariant(row.status)} className="capitalize">
          {row.status}
        </Badge>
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
      render: (row) => <span>{formatDate(row.created_at)}</span>,
    },
    {
      key: "id",
      header: "",
      render: () => (
        <Button variant="ghost" size="sm">
          View
        </Button>
      ),
    },
  ];

  return (
    <SidebarLayout
      appName="Antronaut"
      items={SIDEBAR_ITEMS}
      footer={
        <p className="text-xs text-[var(--color-muted-foreground)]">
          Signed in with your company account
        </p>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-fg)]">
            Projects
          </h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            Everything your company is working on, in one place.
          </p>
        </div>

        <StatCardsGrid stats={stats} />

        <Card className="rounded-[var(--radius-md)]">
          <CardHeader className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-1 flex-col gap-2 sm:max-w-sm">
                <Label htmlFor="project-search">Search projects</Label>
                <Input
                  id="project-search"
                  placeholder="Search by name or description..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant={view === "grid" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setView("grid")}
                  aria-pressed={view === "grid"}
                >
                  Grid
                </Button>
                <Button
                  variant={view === "table" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setView("table")}
                  aria-pressed={view === "table"}
                >
                  Table
                </Button>
              </div>
            </div>

            <Tabs value={tab} onValueChange={(value) => setTab(value as FilterTab)}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
                <TabsTrigger value="archived">Archived</TabsTrigger>
              </TabsList>
              <TabsContent value={tab} />
            </Tabs>
          </CardHeader>

          <Separator />

          <CardContent className="pt-6">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                <p className="text-sm font-medium text-[var(--color-fg)]">
                  No projects found
                </p>
                <p className="text-sm text-[var(--color-muted-foreground)]">
                  Try adjusting your search or filters.
                </p>
              </div>
            ) : view === "table" ? (
              <DataTable
                columns={columns}
                rows={filtered}
                emptyMessage="No projects match your filters."
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((project) => (
                  <Card
                    key={project.id}
                    className="flex flex-col justify-between rounded-[var(--radius-md)]"
                  >
                    <CardHeader className="gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base">{project.name}</CardTitle>
                        <Badge variant={statusVariant(project.status)} className="capitalize">
                          {project.status}
                        </Badge>
                      </div>
                      <CardDescription>{project.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between text-sm text-[var(--color-muted-foreground)]">
                      <span>{project.fileCount} files</span>
                      <span>{formatDate(project.created_at)}</span>
                    </CardContent>
                    <CardFooter>
                      <Button variant="outline" size="sm" className="w-full">
                        View project
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </SidebarLayout>
  );
}