"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Project, File as ProjectFile } from "@/types";
import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
import StatCardsGrid from "@/components/templates/dashboard.stat_cards_grid";
import type { Stat } from "@/components/templates/dashboard.stat_cards_grid";
import DataTable from "@/components/templates/dashboard.data_table";
import type { DataTableColumn } from "@/components/templates/dashboard.data_table";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Button from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import {
  ArrowLeft,
  FileText,
  Download,
  MoreHorizontal,
  Upload,
  CalendarDays,
  FolderOpen,
} from "lucide-react";

type ProjectWithMeta = Project & {
  name: string;
  description: string;
  status: "active" | "completed" | "on_hold";
  progress: number;
};

type FileRow = ProjectFile & {
  name: string;
  type: string;
  sizeLabel: string;
  uploadedAt: string;
  status: "ready" | "processing";
};

const sidebarItems: SidebarItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/projects", active: true },
  { label: "Files", href: "/files" },
  { label: "Settings", href: "/settings" },
];

function statusVariant(status: ProjectWithMeta["status"]) {
  switch (status) {
    case "active":
      return "default" as const;
    case "completed":
      return "secondary" as const;
    case "on_hold":
      return "outline" as const;
    default:
      return "default" as const;
  }
}

function statusLabel(status: ProjectWithMeta["status"]) {
  switch (status) {
    case "active":
      return "Active";
    case "completed":
      return "Completed";
    case "on_hold":
      return "On Hold";
    default:
      return status;
  }
}

interface ProjectDetailPageProps {
  params: { id: string };
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { id } = params;

  const project: ProjectWithMeta = useMemo(
    () => ({
      id,
      user_id: "user_123",
      created_at: "2024-01-12T09:30:00.000Z",
      name: `Project ${id.slice(0, 8)}`,
      description:
        "Onboarding documents, contracts, and deliverables shared between your company and our team.",
      status: "active",
      progress: 68,
    }),
    [id]
  );

  const files: FileRow[] = useMemo(
    () => [
      {
        id: "f1",
        user_id: project.user_id,
        created_at: "2024-02-01T10:00:00.000Z",
        name: "Statement of Work.pdf",
        type: "PDF",
        sizeLabel: "1.2 MB",
        uploadedAt: "Feb 1, 2024",
        status: "ready",
      },
      {
        id: "f2",
        user_id: project.user_id,
        created_at: "2024-02-14T14:20:00.000Z",
        name: "Brand Guidelines.zip",
        type: "ZIP",
        sizeLabel: "18.4 MB",
        uploadedAt: "Feb 14, 2024",
        status: "ready",
      },
      {
        id: "f3",
        user_id: project.user_id,
        created_at: "2024-03-03T08:45:00.000Z",
        name: "Q1 Progress Report.docx",
        type: "DOCX",
        sizeLabel: "540 KB",
        uploadedAt: "Mar 3, 2024",
        status: "processing",
      },
    ],
    [project.user_id]
  );

  const [uploadOpen, setUploadOpen] = useState(false);

  const stats: Stat[] = [
    { label: "Files", value: String(files.length) },
    { label: "Completion", value: `${project.progress}%`, delta: { value: "+5%", positive: true } },
    { label: "Status", value: statusLabel(project.status) },
    { label: "Last Update", value: "3 days ago" },
  ];

  const columns: DataTableColumn<FileRow>[] = [
    {
      key: "name",
      header: "File",
      render: (row) => (
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[var(--color-muted-foreground)]" aria-hidden="true" />
          <span className="font-medium text-[var(--color-fg)]">{row.name}</span>
        </div>
      ),
    },
    { key: "type", header: "Type" },
    { key: "sizeLabel", header: "Size" },
    { key: "uploadedAt", header: "Uploaded" },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <Badge variant={row.status === "ready" ? "default" : "secondary"}>
          {row.status === "ready" ? "Ready" : "Processing"}
        </Badge>
      ),
    },
    {
      key: "id",
      header: "",
      render: (row) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" aria-label={`Actions for ${row.name}`}>
                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>File actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <span className="flex items-center gap-2">
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download
                </span>
              </DropdownMenuItem>
              <DropdownMenuItem>Rename</DropdownMenuItem>
              <DropdownMenuItem>Remove</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  return (
    <SidebarLayout
      appName="Antronaut"
      items={sidebarItems}
      footer={
        <p className="text-xs text-[var(--color-muted-foreground)]">
          Signed in with your company account
        </p>
      }
    >
      <div className="flex flex-col gap-6">
        <div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1 text-sm text-[var(--color-muted-foreground)] hover:text-[var(--color-fg)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] rounded-[var(--radius-sm)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to projects
          </Link>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-fg)]">
                {project.name}
              </h1>
              <Badge variant={statusVariant(project.status)}>{statusLabel(project.status)}</Badge>
            </div>
            <p className="max-w-2xl text-sm text-[var(--color-muted-foreground)]">
              {project.description}
            </p>
            <div className="flex items-center gap-1 text-xs text-[var(--color-muted-foreground)]">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              Created{" "}
              {new Date(project.created_at).toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>

          <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
            <DialogTrigger>
              <Button className="gap-2">
                <Upload className="h-4 w-4" aria-hidden="true" />
                Upload file
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload a file</DialogTitle>
                <DialogDescription>
                  Add a document to this project. Only your company can view it.
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-3 py-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="file-name">File name</Label>
                  <Input id="file-name" placeholder="e.g. Invoice-March.pdf" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="file-input">Choose file</Label>
                  <Input id="file-input" type="file" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setUploadOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setUploadOpen(false)}>Upload</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <StatCardsGrid stats={stats} />

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Project progress</CardTitle>
            <CardDescription>Overall completion across all deliverables</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Progress value={project.progress} max={100} />
            <span className="text-sm text-[var(--color-muted-foreground)]">
              {project.progress}% complete
            </span>
          </CardContent>
        </Card>

        <Separator />

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
            <div className="flex items-center gap-2">
              <FolderOpen className="h-4 w-4 text-[var(--color-muted-foreground)]" aria-hidden="true" />
              <CardTitle className="text-base">Files</CardTitle>
            </div>
            <CardDescription>{files.length} total</CardDescription>
          </CardHeader>
          <CardContent>
            {files.length === 0 ? (
              <Alert>
                <AlertTitle>No files yet</AlertTitle>
                <AlertDescription>
                  Upload your first document to get started with this project.
                </AlertDescription>
              </Alert>
            ) : (
              <DataTable
                columns={columns}
                rows={files}
                emptyMessage="No files have been uploaded to this project yet."
              />
            )}
          </CardContent>
          <CardFooter>
            <p className="text-xs text-[var(--color-muted-foreground)]">
              Files are only visible to members of your company.
            </p>
          </CardFooter>
        </Card>
      </div>
    </SidebarLayout>
  );
}