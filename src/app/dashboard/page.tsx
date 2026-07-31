import type { Metadata } from "next";
import type { Company, File, Project } from "@/types";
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
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Dashboard | Antronaut",
  description: "Overview of your company's projects, files, and activity.",
};

const sidebarItems: SidebarItem[] = [
  { label: "Dashboard", href: "/dashboard", active: true },
  { label: "Projects", href: "/projects" },
  { label: "Files", href: "/files" },
  { label: "Account", href: "/account" },
];

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function shortId(id: string): string {
  return id.length > 8 ? id.slice(0, 8) : id;
}

const company: Company = {
  id: "cmp_9f21ab3c",
  user_id: "usr_1a2b3c4d",
  created_at: "2023-11-02T09:15:00.000Z",
};

const recentProjects: Project[] = [
  {
    id: "prj_7c1de9a0",
    user_id: "usr_1a2b3c4d",
    created_at: "2024-05-18T14:22:00.000Z",
  },
  {
    id: "prj_44be2f11",
    user_id: "usr_1a2b3c4d",
    created_at: "2024-05-11T10:05:00.000Z",
  },
  {
    id: "prj_ab9012ef",
    user_id: "usr_1a2b3c4d",
    created_at: "2024-04-29T08:40:00.000Z",
  },
];

const recentFiles: File[] = [
  {
    id: "fil_02aa19dd",
    user_id: "usr_1a2b3c4d",
    created_at: "2024-05-19T16:02:00.000Z",
  },
  {
    id: "fil_8899cc10",
    user_id: "usr_1a2b3c4d",
    created_at: "2024-05-17T12:30:00.000Z",
  },
  {
    id: "fil_b1220f4e",
    user_id: "usr_1a2b3c4d",
    created_at: "2024-05-15T09:11:00.000Z",
  },
];

const stats: Stat[] = [
  { label: "Active Projects", value: String(recentProjects.length) },
  {
    label: "Files Uploaded",
    value: String(recentFiles.length),
    delta: { value: "+2 this week", positive: true },
  },
  { label: "Company", value: shortId(company.id) },
  {
    label: "Member Since",
    value: formatDate(company.created_at),
  },
];

const projectColumns: DataTableColumn<Project>[] = [
  {
    key: "id",
    header: "Project",
    render: (row) => (
      <span className="font-medium text-[var(--color-fg)]">
        Project #{shortId(row.id)}
      </span>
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
    header: "Owner",
    render: (row) => (
      <Badge variant="secondary">{shortId(row.user_id)}</Badge>
    ),
  },
];

const fileColumns: DataTableColumn<File>[] = [
  {
    key: "id",
    header: "File",
    render: (row) => (
      <span className="font-medium text-[var(--color-fg)]">
        File #{shortId(row.id)}
      </span>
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
    header: "Owner",
    render: (row) => (
      <Badge variant="secondary">{shortId(row.user_id)}</Badge>
    ),
  },
];

export default function DashboardPage(): JSX.Element {
  return (
    <SidebarLayout
      appName="Antronaut"
      items={sidebarItems}
      footer={
        <div className="flex flex-col gap-1 text-xs text-[var(--color-muted-foreground)]">
          <span>Signed in as</span>
          <span className="font-medium text-[var(--color-fg)]">
            Company {shortId(company.id)}
          </span>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-fg)]">
            Welcome back
          </h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            Here&apos;s what&apos;s happening with your company&apos;s
            projects and files.
          </p>
        </div>

        <StatCardsGrid stats={stats} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Projects</CardTitle>
              <CardDescription>
                The latest projects tied to your company account.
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
              <CardTitle>Company</CardTitle>
              <CardDescription>Your account overview.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--color-muted-foreground)]">
                  Company ID
                </span>
                <span className="text-sm font-medium text-[var(--color-fg)]">
                  {shortId(company.id)}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--color-muted-foreground)]">
                  Owner
                </span>
                <span className="text-sm font-medium text-[var(--color-fg)]">
                  {shortId(company.user_id)}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-[var(--color-muted-foreground)]">
                  Created
                </span>
                <span className="text-sm font-medium text-[var(--color-fg)]">
                  {formatDate(company.created_at)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Files</CardTitle>
            <CardDescription>
              Files uploaded across your projects.
            </CardDescription>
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
    </SidebarLayout>
  );
}