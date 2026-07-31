import type { Metadata } from "next";
import type { Project, File as FileRecord } from "@/types";
import { format } from "date-fns";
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

export const metadata: Metadata = {
  title: "Dashboard | Antronaut",
  description: "Overview of your company's projects, files, and activity.",
};

const navItems: SidebarItem[] = [
  { label: "Dashboard", href: "/dashboard", active: true },
  { label: "Projects", href: "/projects" },
  { label: "Files", href: "/files" },
  { label: "Account", href: "/account" },
];

// Demo data scoped to the signed-in company. In production this is fetched
// server-side and filtered by the authenticated user's company_id.
const recentProjects: Project[] = [
  {
    id: "proj_8f2c1a",
    user_id: "usr_4c19",
    created_at: "2024-05-12T09:32:00.000Z",
  },
  {
    id: "proj_1b7e9d",
    user_id: "usr_4c19",
    created_at: "2024-05-08T14:05:00.000Z",
  },
  {
    id: "proj_6a3f22",
    user_id: "usr_4c19",
    created_at: "2024-04-29T11:47:00.000Z",
  },
];

const recentFiles: FileRecord[] = [
  {
    id: "file_a91c3d",
    user_id: "usr_4c19",
    created_at: "2024-05-13T16:20:00.000Z",
  },
  {
    id: "file_c02e88",
    user_id: "usr_4c19",
    created_at: "2024-05-10T08:11:00.000Z",
  },
  {
    id: "file_f5d417",
    user_id: "usr_4c19",
    created_at: "2024-05-01T19:44:00.000Z",
  },
];

const stats: Stat[] = [
  {
    label: "Active Projects",
    value: String(recentProjects.length),
    delta: { value: "+1 this month", positive: true },
  },
  {
    label: "Files Uploaded",
    value: String(recentFiles.length),
    delta: { value: "+2 this month", positive: true },
  },
  {
    label: "Open Sessions",
    value: "1",
  },
  {
    label: "Company Members",
    value: "3",
  },
];

function formatDate(value: string): string {
  try {
    return format(new Date(value), "MMM d, yyyy");
  } catch {
    return value;
  }
}

const projectColumns: DataTableColumn<Project>[] = [
  {
    key: "id",
    header: "Project ID",
    render: (row) => (
      <span className="font-medium text-[var(--color-fg)]">{row.id}</span>
    ),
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
    key: "user_id",
    header: "Status",
    render: () => <Badge variant="secondary">In progress</Badge>,
  },
];

const fileColumns: DataTableColumn<FileRecord>[] = [
  {
    key: "id",
    header: "File ID",
    render: (row) => (
      <span className="font-medium text-[var(--color-fg)]">{row.id}</span>
    ),
  },
  {
    key: "created_at",
    header: "Uploaded",
    render: (row) => (
      <span className="text-sm text-[var(--color-muted-foreground)]">
        {formatDate(row.created_at)}
      </span>
    ),
  },
  {
    key: "user_id",
    header: "Visibility",
    render: () => <Badge variant="outline">Private</Badge>,
  },
];

const sidebarFooter = (
  <div className="flex flex-col gap-1 rounded-[var(--radius-md)] bg-[var(--color-muted)] p-3">
    <span className="text-xs font-medium text-[var(--color-fg)]">
      Acme Corp
    </span>
    <span className="text-xs text-[var(--color-muted-foreground)]">
      customer@acme.com
    </span>
  </div>
);

export default function DashboardPage(): JSX.Element {
  return (
    <SidebarLayout appName="Antronaut" items={navItems} footer={sidebarFooter}>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-fg)]">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted-foreground)]">
            Here&apos;s what&apos;s happening with your company&apos;s
            projects and files.
          </p>
        </div>

        <StatCardsGrid stats={stats} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Projects</CardTitle>
              <CardDescription>
                Your company&apos;s most recently created projects.
              </CardDescription>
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
              <CardDescription>
                Files uploaded to your account.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={fileColumns}
                rows={recentFiles}
                emptyMessage="No files yet."
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </SidebarLayout>
  );
}