import type { Metadata } from "next";
import type { Company, File as CompanyFile, Project } from "@/types";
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
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Dashboard | Antronaut Portal",
  description: "Overview of your company's projects and files.",
};

interface ProjectRow extends Project {
  name: string;
  status: "active" | "completed" | "on_hold";
  updatedAt: string;
}

interface FileRow extends CompanyFile {
  name: string;
  size: string;
  projectName: string;
}

const activeCompany: Company = {
  id: "comp_01",
  user_id: "usr_01",
  created_at: "2024-01-12T09:00:00.000Z",
};

const recentProjects: ProjectRow[] = [
  {
    id: "proj_01",
    user_id: "usr_01",
    created_at: "2024-03-02T10:00:00.000Z",
    name: "Brand Refresh",
    status: "active",
    updatedAt: "2 hours ago",
  },
  {
    id: "proj_02",
    user_id: "usr_01",
    created_at: "2024-02-18T10:00:00.000Z",
    name: "Q2 Marketing Site",
    status: "on_hold",
    updatedAt: "1 day ago",
  },
  {
    id: "proj_03",
    user_id: "usr_01",
    created_at: "2024-01-30T10:00:00.000Z",
    name: "Onboarding Flow",
    status: "completed",
    updatedAt: "3 days ago",
  },
];

const recentFiles: FileRow[] = [
  {
    id: "file_01",
    user_id: "usr_01",
    created_at: "2024-03-04T14:20:00.000Z",
    name: "brand-guidelines-v3.pdf",
    size: "4.2 MB",
    projectName: "Brand Refresh",
  },
  {
    id: "file_02",
    user_id: "usr_01",
    created_at: "2024-03-01T09:05:00.000Z",
    name: "site-wireframes.fig",
    size: "1.8 MB",
    projectName: "Q2 Marketing Site",
  },
  {
    id: "file_03",
    user_id: "usr_01",
    created_at: "2024-02-27T16:40:00.000Z",
    name: "onboarding-copy.docx",
    size: "220 KB",
    projectName: "Onboarding Flow",
  },
];

const stats: Stat[] = [
  { label: "Active Projects", value: "2", delta: { value: "+1 this month", positive: true } },
  { label: "Total Files", value: "18", delta: { value: "+3 this week", positive: true } },
  { label: "Storage Used", value: "6.4 GB", delta: { value: "of 25 GB", positive: true } },
  { label: "Team Members", value: "4" },
];

const sidebarItems: SidebarItem[] = [
  { label: "Dashboard", href: "/dashboard", active: true },
  { label: "Projects", href: "/projects" },
  { label: "Files", href: "/files" },
  { label: "Settings", href: "/settings" },
];

function statusVariant(status: ProjectRow["status"]): "default" | "secondary" | "outline" {
  if (status === "active") return "default";
  if (status === "on_hold") return "secondary";
  return "outline";
}

function formatStatus(status: ProjectRow["status"]): string {
  if (status === "on_hold") return "On Hold";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

const projectColumns: DataTableColumn<ProjectRow>[] = [
  { key: "name", header: "Project" },
  {
    key: "status",
    header: "Status",
    render: (row) => <Badge variant={statusVariant(row.status)}>{formatStatus(row.status)}</Badge>,
  },
  { key: "updatedAt", header: "Updated" },
];

const fileColumns: DataTableColumn<FileRow>[] = [
  { key: "name", header: "File" },
  { key: "projectName", header: "Project" },
  { key: "size", header: "Size" },
];

export default function DashboardPage() {
  const footer = (
    <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] p-3">
      <Avatar>
        <AvatarFallback>AC</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-[var(--color-fg)]">Acme Company</p>
        <p className="truncate text-xs text-[var(--color-muted-foreground)]">
          ID: {activeCompany.id}
        </p>
      </div>
    </div>
  );

  return (
    <SidebarLayout appName="Antronaut Portal" items={sidebarItems} footer={footer}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-fg)]">
            Dashboard
          </h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            A quick overview of your company&apos;s projects and files.
          </p>
        </div>

        <StatCardsGrid stats={stats} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Projects</CardTitle>
              <CardDescription>Latest activity across your projects</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={projectColumns}
                rows={recentProjects}
                emptyMessage="No projects yet."
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Files</CardTitle>
              <CardDescription>Files uploaded to your projects</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={fileColumns}
                rows={recentFiles}
                emptyMessage="No files uploaded yet."
              />
            </CardContent>
          </Card>
        </div>

        <Separator />

        <p className="text-xs text-[var(--color-muted-foreground)]">
          You&apos;re viewing data scoped to your company only. Contact support if you believe
          something is missing.
        </p>
      </div>
    </SidebarLayout>
  );
}