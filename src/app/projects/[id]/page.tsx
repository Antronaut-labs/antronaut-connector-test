import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { ArrowLeft, FolderKanban, FileText, Building2 } from "lucide-react";

import type { Project, File as ProjectFile, Company } from "@/types";

import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
import StatCardsGrid from "@/components/templates/dashboard.stat_cards_grid";
import type { Stat } from "@/components/templates/dashboard.stat_cards_grid";
import DataTable from "@/components/templates/dashboard.data_table";
import type { DataTableColumn } from "@/components/templates/dashboard.data_table";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Project Detail | Antronaut",
  description: "View project details, status and associated files.",
};

type ProjectStatus = "active" | "completed" | "on_hold";

type ProjectDetail = Project & {
  name: string;
  description: string;
  status: ProjectStatus;
  company: Pick<Company, "id"> & { name: string };
};

type ProjectFileRow = ProjectFile & {
  name: string;
  type: string;
  size: string;
};

interface ProjectDetailPageProps {
  params: { id: string };
}

function getProjectById(id: string): ProjectDetail | null {
  if (!id) return null;

  return {
    id,
    user_id: "user_1024",
    created_at: "2024-02-11T09:30:00.000Z",
    name: "Storefront Redesign",
    description:
      "Full redesign of the customer-facing storefront, including checkout flow, mobile responsiveness, and updated brand system.",
    status: "active",
    company: {
      id: "company_88",
      name: "Northwind Traders",
    },
  };
}

function getFilesForProject(projectId: string): ProjectFileRow[] {
  return [
    {
      id: "file_1",
      user_id: "user_1024",
      created_at: "2024-03-02T14:12:00.000Z",
      name: "brand-guidelines.pdf",
      type: "PDF",
      size: "2.4 MB",
    },
    {
      id: "file_2",
      user_id: "user_1024",
      created_at: "2024-03-05T11:45:00.000Z",
      name: "checkout-flow-wireframes.fig",
      type: "Figma",
      size: "8.1 MB",
    },
    {
      id: "file_3",
      user_id: "user_1024",
      created_at: "2024-03-10T16:20:00.000Z",
      name: "final-signoff.docx",
      type: "Word",
      size: "540 KB",
    },
  ];
}

function formatDate(value: string): string {
  try {
    return format(new Date(value), "MMM d, yyyy");
  } catch {
    return value;
  }
}

function statusLabel(status: ProjectStatus): string {
  switch (status) {
    case "active":
      return "Active";
    case "completed":
      return "Completed";
    case "on_hold":
      return "On hold";
    default:
      return status;
  }
}

function statusVariant(
  status: ProjectStatus
): "default" | "secondary" | "outline" {
  switch (status) {
    case "active":
      return "default";
    case "completed":
      return "secondary";
    case "on_hold":
      return "outline";
    default:
      return "outline";
  }
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const project = getProjectById(params.id);

  if (!project) {
    notFound();
  }

  const files = getFilesForProject(project.id);

  const items: SidebarItem[] = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Projects", href: "/projects", active: true },
    { label: "Files", href: "/files" },
    { label: "Account", href: "/account" },
  ];

  const stats: Stat[] = [
    { label: "Files", value: String(files.length) },
    { label: "Status", value: statusLabel(project.status) },
    { label: "Created", value: formatDate(project.created_at) },
    { label: "Company", value: project.company.name },
  ];

  const columns: DataTableColumn<ProjectFileRow>[] = [
    { key: "name", header: "File name" },
    { key: "type", header: "Type" },
    { key: "size", header: "Size" },
    {
      key: "created_at",
      header: "Uploaded",
      render: (row) => formatDate(row.created_at),
    },
  ];

  return (
    <SidebarLayout
      appName="Antronaut"
      items={items}
      footer={
        <p className="text-xs text-[var(--color-muted-foreground)]">
          Signed in as {project.company.name}
        </p>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/projects">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to projects
            </Link>
          </Button>
        </div>

        <Card className="border-[var(--color-border)] bg-[var(--color-card)]">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary)]/10 text-[var(--color-primary)]">
                <FolderKanban className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-xl font-semibold">
                  {project.name}
                </CardTitle>
                <CardDescription className="mt-1 flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" />
                  {project.company.name}
                </CardDescription>
              </div>
            </div>
            <Badge variant={statusVariant(project.status)}>
              {statusLabel(project.status)}
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-[var(--color-muted-foreground)]">
              {project.description}
            </p>
          </CardContent>
          <CardFooter className="flex flex-col gap-1 text-xs text-[var(--color-muted-foreground)] sm:flex-row sm:items-center sm:gap-4">
            <span>Project ID: {project.id}</span>
            <span className="hidden sm:inline">•</span>
            <span>Created {formatDate(project.created_at)}</span>
          </CardFooter>
        </Card>

        <StatCardsGrid stats={stats} />

        <Separator />

        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[var(--color-muted-foreground)]" />
            <h2 className="text-base font-semibold">Files</h2>
          </div>
          <DataTable<ProjectFileRow>
            columns={columns}
            rows={files}
            emptyMessage="No files have been uploaded to this project yet."
          />
        </div>
      </div>
    </SidebarLayout>
  );
}