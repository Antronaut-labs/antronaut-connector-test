"use client";

import { useMemo, useState } from "react";
import type { File as FileRecordBase } from "@/types";
import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
import DataTable from "@/components/templates/dashboard.data_table";
import type { DataTableColumn } from "@/components/templates/dashboard.data_table";
import StatCardsGrid from "@/components/templates/dashboard.stat_cards_grid";
import type { Stat } from "@/components/templates/dashboard.stat_cards_grid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import {
  Search,
  Upload,
  FileText,
  FileImage,
  FileArchive,
  MoreVertical,
  Download,
  Trash2,
  FolderOpen,
} from "lucide-react";

type FileRecord = FileRecordBase & {
  name: string;
  projectName: string;
  sizeLabel: string;
  kind: "document" | "image" | "archive";
};

const NAV_ITEMS: SidebarItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/projects" },
  { label: "Files", href: "/files", active: true },
  { label: "Settings", href: "/settings" },
];

const INITIAL_FILES: FileRecord[] = [
  {
    id: "file_1",
    user_id: "user_1",
    created_at: "2024-05-02T10:15:00.000Z",
    name: "brand-guidelines.pdf",
    projectName: "Website Redesign",
    sizeLabel: "2.4 MB",
    kind: "document",
  },
  {
    id: "file_2",
    user_id: "user_1",
    created_at: "2024-05-04T09:32:00.000Z",
    name: "homepage-hero.png",
    projectName: "Website Redesign",
    sizeLabel: "1.1 MB",
    kind: "image",
  },
  {
    id: "file_3",
    user_id: "user_1",
    created_at: "2024-05-06T14:02:00.000Z",
    name: "onboarding-flow.pdf",
    projectName: "Mobile App",
    sizeLabel: "3.8 MB",
    kind: "document",
  },
  {
    id: "file_4",
    user_id: "user_1",
    created_at: "2024-05-08T17:45:00.000Z",
    name: "assets-export.zip",
    projectName: "Mobile App",
    sizeLabel: "18.2 MB",
    kind: "archive",
  },
  {
    id: "file_5",
    user_id: "user_1",
    created_at: "2024-05-10T11:20:00.000Z",
    name: "invoice-april.pdf",
    projectName: "Billing",
    sizeLabel: "220 KB",
    kind: "document",
  },
];

const PROJECT_OPTIONS = ["Website Redesign", "Mobile App", "Billing"];

function formatDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function fileIcon(kind: FileRecord["kind"]) {
  switch (kind) {
    case "image":
      return <FileImage className="h-4 w-4 text-[var(--color-muted-foreground)]" />;
    case "archive":
      return <FileArchive className="h-4 w-4 text-[var(--color-muted-foreground)]" />;
    default:
      return <FileText className="h-4 w-4 text-[var(--color-muted-foreground)]" />;
  }
}

export default function FilesPage(): JSX.Element {
  const { toast } = useToast();
  const [files, setFiles] = useState<FileRecord[]>(INITIAL_FILES);
  const [query, setQuery] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadName, setUploadName] = useState("");
  const [uploadProject, setUploadProject] = useState<string>(PROJECT_OPTIONS[0]);
  const [isUploading, setIsUploading] = useState(false);

  const filteredFiles = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return files;
    return files.filter(
      (file) =>
        file.name.toLowerCase().includes(term) ||
        file.projectName.toLowerCase().includes(term)
    );
  }, [files, query]);

  const totalSizeMb = 43.7;

  const stats: Stat[] = [
    { label: "Total Files", value: String(files.length) },
    { label: "Storage Used", value: `${totalSizeMb} MB` },
    {
      label: "Projects with Files",
      value: String(new Set(files.map((f) => f.projectName)).size),
    },
    { label: "Uploaded This Month", value: "5", delta: { value: "+5", positive: true } },
  ];

  const handleUpload = () => {
    if (!uploadName.trim()) {
      toast({
        title: "File name required",
        description: "Please enter a name for the file before uploading.",
        variant: "destructive",
      });
      return;
    }
    setIsUploading(true);
    window.setTimeout(() => {
      const newFile: FileRecord = {
        id: `file_${Date.now()}`,
        user_id: "user_1",
        created_at: new Date().toISOString(),
        name: uploadName.trim(),
        projectName: uploadProject,
        sizeLabel: "—",
        kind: "document",
      };
      setFiles((prev) => [newFile, ...prev]);
      setIsUploading(false);
      setUploadOpen(false);
      setUploadName("");
      toast({
        title: "File uploaded",
        description: `${newFile.name} was added to ${newFile.projectName}.`,
      });
    }, 600);
  };

  const handleDelete = (file: FileRecord) => {
    setFiles((prev) => prev.filter((f) => f.id !== file.id));
    toast({
      title: "File deleted",
      description: `${file.name} was removed.`,
    });
  };

  const handleDownload = (file: FileRecord) => {
    toast({
      title: "Download started",
      description: `${file.name} is downloading.`,
    });
  };

  const columns: DataTableColumn<FileRecord>[] = [
    {
      key: "name",
      header: "Name",
      render: (row) => (
        <div className="flex items-center gap-2">
          {fileIcon(row.kind)}
          <span className="font-medium text-[var(--color-fg)]">{row.name}</span>
        </div>
      ),
    },
    {
      key: "projectName",
      header: "Project",
      render: (row) => (
        <div className="flex items-center gap-1.5 text-sm text-[var(--color-muted-foreground)]">
          <FolderOpen className="h-3.5 w-3.5" />
          {row.projectName}
        </div>
      ),
    },
    {
      key: "sizeLabel",
      header: "Size",
      render: (row) => (
        <span className="text-sm text-[var(--color-muted-foreground)]">{row.sizeLabel}</span>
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
      key: "id",
      header: "",
      render: (row) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Actions for ${row.name}`}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleDownload(row)}>
                <Download className="mr-2 h-4 w-4" />
                Download
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleDelete(row)}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  return (
    <SidebarLayout
      appName="Antronaut"
      items={NAV_ITEMS}
      footer={
        <div className="px-2 py-1 text-xs text-[var(--color-muted-foreground)]">
          Signed in via magic link
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-fg)]">
            Files
          </h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            All files uploaded to your company&apos;s projects.
          </p>
        </div>

        <StatCardsGrid stats={stats} />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted-foreground)]" />
            <Input
              type="search"
              placeholder="Search files or projects..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
              aria-label="Search files"
            />
          </div>

          <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
            <DialogTrigger>
              <Button size="sm" className="w-full sm:w-auto">
                <Upload className="mr-2 h-4 w-4" />
                Upload File
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Upload a file</DialogTitle>
                <DialogDescription>
                  Add a new file to one of your projects.
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col gap-4 py-2">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="file-name">File name</Label>
                  <Input
                    id="file-name"
                    placeholder="e.g. proposal-final.pdf"
                    value={uploadName}
                    onChange={(e) => setUploadName(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="file-project">Project</Label>
                  <Select value={uploadProject} onValueChange={setUploadProject}>
                    <SelectTrigger id="file-project">
                      <SelectValue placeholder="Select a project" />
                    </SelectTrigger>
                    <SelectContent>
                      {PROJECT_OPTIONS.map((project) => (
                        <SelectItem key={project} value={project}>
                          {project}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="file-input">Choose file</Label>
                  <Input id="file-input" type="file" />
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setUploadOpen(false)}
                  disabled={isUploading}
                >
                  Cancel
                </Button>
                <Button onClick={handleUpload} disabled={isUploading}>
                  {isUploading ? "Uploading..." : "Upload"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {query && (
          <div className="flex items-center gap-2">
            <Badge variant="secondary">
              {filteredFiles.length} result{filteredFiles.length === 1 ? "" : "s"}
            </Badge>
          </div>
        )}

        <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-card)]">
          <DataTable
            columns={columns}
            rows={filteredFiles}
            emptyMessage="No files match your search."
          />
        </div>
      </div>
    </SidebarLayout>
  );
}