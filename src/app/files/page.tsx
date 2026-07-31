"use client";

import * as React from "react";
import type { File as FileType } from "@/types";
import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
import DataTable from "@/components/templates/dashboard.data_table";
import type { DataTableColumn } from "@/components/templates/dashboard.data_table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Upload, FileText, Download, Trash2, Search } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface FileRecord extends FileType {
  name: string;
  projectName: string;
  sizeLabel: string;
  fileType: string;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/projects" },
  { label: "Files", href: "/files", active: true },
  { label: "Account", href: "/account" },
];

const INITIAL_FILES: FileRecord[] = [
  {
    id: "f1",
    user_id: "u1",
    created_at: "2024-05-02T10:15:00Z",
    name: "brand-guidelines.pdf",
    projectName: "Website Redesign",
    sizeLabel: "2.4 MB",
    fileType: "PDF",
  },
  {
    id: "f2",
    user_id: "u1",
    created_at: "2024-05-10T14:32:00Z",
    name: "wireframes-v2.fig",
    projectName: "Website Redesign",
    sizeLabel: "8.1 MB",
    fileType: "FIG",
  },
  {
    id: "f3",
    user_id: "u1",
    created_at: "2024-04-21T09:05:00Z",
    name: "invoice-april.pdf",
    projectName: "Billing",
    sizeLabel: "112 KB",
    fileType: "PDF",
  },
  {
    id: "f4",
    user_id: "u1",
    created_at: "2024-03-30T16:44:00Z",
    name: "mobile-app-spec.docx",
    projectName: "Mobile App",
    sizeLabel: "540 KB",
    fileType: "DOCX",
  },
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

export default function FilesPage(): JSX.Element {
  const { toast } = useToast();
  const [files, setFiles] = React.useState<FileRecord[]>(INITIAL_FILES);
  const [query, setQuery] = React.useState("");
  const [projectFilter, setProjectFilter] = React.useState<string>("all");
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [pendingName, setPendingName] = React.useState("");
  const [pendingNotes, setPendingNotes] = React.useState("");

  const projectOptions = React.useMemo(() => {
    const unique = Array.from(new Set(files.map((f) => f.projectName)));
    return unique;
  }, [files]);

  const filteredFiles = React.useMemo(() => {
    return files.filter((f) => {
      const matchesQuery = f.name.toLowerCase().includes(query.trim().toLowerCase());
      const matchesProject = projectFilter === "all" || f.projectName === projectFilter;
      return matchesQuery && matchesProject;
    });
  }, [files, query, projectFilter]);

  function handleUpload(): void {
    if (!pendingName.trim()) {
      toast({
        title: "File name required",
        description: "Please provide a name for the file before uploading.",
        variant: "destructive",
      });
      return;
    }
    const newFile: FileRecord = {
      id: `f${files.length + 1}-${Date.now()}`,
      user_id: "u1",
      created_at: new Date().toISOString(),
      name: pendingName.trim(),
      projectName: pendingNotes.trim() || "Unassigned",
      sizeLabel: "—",
      fileType: pendingName.split(".").pop()?.toUpperCase() ?? "FILE",
    };
    setFiles((prev) => [newFile, ...prev]);
    setPendingName("");
    setPendingNotes("");
    setUploadOpen(false);
    toast({
      title: "File uploaded",
      description: `${newFile.name} has been added.`,
    });
  }

  function handleDelete(id: string): void {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    toast({ title: "File removed" });
  }

  const columns: DataTableColumn<FileRecord>[] = [
    {
      key: "name",
      header: "Name",
      render: (row) => (
        <div className="flex items-center gap-2">
          <FileText
            className="h-4 w-4 shrink-0 text-[var(--color-muted-foreground)]"
            aria-hidden="true"
          />
          <span className="font-medium text-[var(--color-fg)]">{row.name}</span>
        </div>
      ),
    },
    {
      key: "projectName",
      header: "Project",
      render: (row) => (
        <Badge variant="secondary" className="whitespace-nowrap">
          {row.projectName}
        </Badge>
      ),
    },
    {
      key: "fileType",
      header: "Type",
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
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Download ${row.name}`}
            onClick={() =>
              toast({
                title: "Download started",
                description: row.name,
              })
            }
          >
            <Download className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Delete ${row.name}`}
            onClick={() => handleDelete(row.id)}
          >
            <Trash2 className="h-4 w-4 text-[var(--color-destructive)]" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <SidebarLayout appName="Antronaut" items={SIDEBAR_ITEMS}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-[var(--color-fg)]">Files</h1>
            <p className="text-sm text-[var(--color-muted-foreground)]">
              All files shared within your company&apos;s projects.
            </p>
          </div>
          <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
            <DialogTrigger>
              <span className="inline-flex">
                <Button>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload file
                </Button>
              </span>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload a file</DialogTitle>
                <DialogDescription>
                  Add a new file to your company workspace. This is a demo uploader.
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-4 py-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="file-name">File name</Label>
                  <Input
                    id="file-name"
                    placeholder="contract-final.pdf"
                    value={pendingName}
                    onChange={(e) => setPendingName(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="file-project">Project (optional)</Label>
                  <Textarea
                    id="file-project"
                    placeholder="Which project does this belong to?"
                    value={pendingNotes}
                    onChange={(e) => setPendingNotes(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose>
                  <span className="inline-flex">
                    <Button variant="ghost">Cancel</Button>
                  </span>
                </DialogClose>
                <Button onClick={handleUpload}>Upload</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader className="gap-1">
            <CardTitle className="text-base">Browse files</CardTitle>
            <CardDescription>Search or filter by project to find what you need.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted-foreground)]"
                  aria-hidden="true"
                />
                <Input
                  aria-label="Search files"
                  placeholder="Search files by name..."
                  className="pl-9"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <Select value={projectFilter} onValueChange={setProjectFilter}>
                <SelectTrigger className="sm:w-56">
                  <SelectValue placeholder="All projects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All projects</SelectItem>
                  {projectOptions.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <DataTable
              columns={columns}
              rows={filteredFiles}
              emptyMessage="No files match your search."
            />
          </CardContent>
        </Card>
      </div>
    </SidebarLayout>
  );
}