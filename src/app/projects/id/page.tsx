"use client";

import { useMemo, useState } from "react";
import type { Project, File as ProjectFileType } from "@/types";
import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
import StatCardsGrid from "@/components/templates/dashboard.stat_cards_grid";
import type { Stat } from "@/components/templates/dashboard.stat_cards_grid";
import DataTable from "@/components/templates/dashboard.data_table";
import type { DataTableColumn } from "@/components/templates/dashboard.data_table";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Download,
  FileText,
  Trash2,
  Upload,
  Users,
} from "lucide-react";

interface FileRow extends ProjectFileType {
  name: string;
  sizeLabel: string;
  type: string;
}

interface ActivityItem {
  id: string;
  label: string;
  timestamp: string;
}

const sidebarItems: SidebarItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/projects", active: true },
  { label: "Files", href: "/files" },
  { label: "Account", href: "/account" },
];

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

export default function ProjectDetailPage(): JSX.Element {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [fileNameDraft, setFileNameDraft] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const nowIso = useMemo(() => new Date().toISOString(), []);

  const project: Project = {
    id: "proj_001",
    user_id: "user_001",
    created_at: "2024-01-12T09:00:00.000Z",
  };

  const [files, setFiles] = useState<FileRow[]>([
    {
      id: "file_001",
      user_id: project.user_id,
      created_at: "2024-02-01T10:30:00.000Z",
      name: "kickoff-brief.pdf",
      sizeLabel: "1.2 MB",
      type: "PDF",
    },
    {
      id: "file_002",
      user_id: project.user_id,
      created_at: "2024-02-14T15:45:00.000Z",
      name: "brand-assets.zip",
      sizeLabel: "8.4 MB",
      type: "ZIP",
    },
    {
      id: "file_003",
      user_id: project.user_id,
      created_at: "2024-03-02T12:00:00.000Z",
      name: "invoice-0032.pdf",
      sizeLabel: "220 KB",
      type: "PDF",
    },
  ]);

  const activity: ActivityItem[] = [
    { id: "act_1", label: "File \"brand-assets.zip\" uploaded", timestamp: "2024-03-02T12:00:00.000Z" },
    { id: "act_2", label: "Project status changed to In Progress", timestamp: "2024-02-20T09:15:00.000Z" },
    { id: "act_3", label: "Project created", timestamp: project.created_at },
  ];

  const stats: Stat[] = [
    { label: "Files", value: String(files.length) },
    { label: "Team Members", value: "3" },
    { label: "Status", value: "In Progress" },
    {
      label: "Last Updated",
      value: formatDate(files[0]?.created_at ?? nowIso),
    },
  ];

  const columns: DataTableColumn<FileRow>[] = [
    {
      key: "name",
      header: "Name",
      render: (row) => (
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 shrink-0 text-[var(--color-muted-foreground)]" />
          <span className="font-medium text-[var(--color-fg)]">{row.name}</span>
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (row) => <Badge variant="secondary">{row.type}</Badge>,
    },
    {
      key: "sizeLabel",
      header: "Size",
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
      key: "id",
      header: "Actions",
      render: (row) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Download ${row.name}`}
          >
            <Download className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Delete ${row.name}`}
            onClick={() => setFiles((prev) => prev.filter((f) => f.id !== row.id))}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  function handleSimulatedUpload(): void {
    if (!fileNameDraft.trim()) return;
    setIsUploading(true);
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        const next = prev + 25;
        if (next >= 100) {
          clearInterval(interval);
          setFiles((current) => [
            {
              id: `file_${Math.random().toString(36).slice(2, 8)}`,
              user_id: project.user_id,
              created_at: new Date().toISOString(),
              name: fileNameDraft.trim(),
              sizeLabel: "—",
              type: fileNameDraft.split(".").pop()?.toUpperCase() ?? "FILE",
            },
            ...current,
          ]);
          setIsUploading(false);
          setUploadOpen(false);
          setFileNameDraft("");
          return 0;
        }
        return next;
      });
    }, 200);
  }

  const footer = (
    <div className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] p-3 text-sm">
      <Building2 className="h-4 w-4 text-[var(--color-muted-foreground)]" />
      <span className="truncate text-[var(--color-muted-foreground)]">
        Acme Company
      </span>
    </div>
  );

  return (
    <SidebarLayout appName="Antronaut" items={sidebarItems} footer={footer}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <a
            href="/projects"
            className="inline-flex w-fit items-center gap-1 text-sm text-[var(--color-muted-foreground)] transition-colors hover:text-[var(--color-fg)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to projects
          </a>

          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-fg)]">
                  Website Redesign
                </h1>
                <Badge variant="default">In Progress</Badge>
              </div>
              <div className="flex items-center gap-1 text-sm text-[var(--color-muted-foreground)]">
                <Calendar className="h-3.5 w-3.5" />
                Created {formatDate(project.created_at)}
              </div>
            </div>

            <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
              <DialogTrigger>
                <Button variant="default" className="gap-2">
                  <Upload className="h-4 w-4" />
                  Upload File
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Upload a file</DialogTitle>
                  <DialogDescription>
                    Add a new file to this project. Only your company can see
                    it.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-3 py-2">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="file-name">File name</Label>
                    <Input
                      id="file-name"
                      placeholder="e.g. proposal-v2.pdf"
                      value={fileNameDraft}
                      onChange={(e) => setFileNameDraft(e.target.value)}
                      disabled={isUploading}
                    />
                  </div>
                  {isUploading ? (
                    <div className="flex flex-col gap-1.5">
                      <Progress value={uploadProgress} max={100} />
                      <span className="text-xs text-[var(--color-muted-foreground)]">
                        Uploading… {uploadProgress}%
                      </span>
                    </div>
                  ) : null}
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setUploadOpen(false)}
                    disabled={isUploading}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSimulatedUpload}
                    disabled={!fileNameDraft.trim() || isUploading}
                  >
                    Upload
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <StatCardsGrid stats={stats} />

        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="files">Files</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card>
              <CardHeader>
                <CardTitle>Project Overview</CardTitle>
                <CardDescription>
                  Summary and key details for this engagement.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <p className="text-sm leading-relaxed text-[var(--color-muted-foreground)]">
                  A full redesign of the customer-facing marketing site,
                  including a new visual identity, responsive layout, and
                  updated content architecture. Deliverables are shared
                  exclusively with your company via this portal.
                </p>
                <Separator />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-[var(--color-muted-foreground)]" />
                    <span className="text-sm">3 team members assigned</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[var(--color-muted-foreground)]" />
                    <span className="text-sm">{files.length} files shared</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="secondary" size="sm">
                  Contact project owner
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="files">
            <Card>
              <CardHeader>
                <CardTitle>Files</CardTitle>
                <CardDescription>
                  All files uploaded for this project.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DataTable<FileRow>
                  columns={columns}
                  rows={files}
                  emptyMessage="No files have been uploaded to this project yet."
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>
                  A timeline of changes made to this project.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col gap-4">
                  {activity.map((item) => (
                    <li key={item.id} className="flex items-start gap-3">
                      <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--color-primary)]" />
                      <div className="flex flex-col">
                        <span className="text-sm text-[var(--color-fg)]">
                          {item.label}
                        </span>
                        <span className="text-xs text-[var(--color-muted-foreground)]">
                          {formatDate(item.timestamp)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </SidebarLayout>
  );
}