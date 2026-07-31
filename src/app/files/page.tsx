"use client";

import { useMemo, useState } from "react";
import type { File as FileRecord } from "@/types";
import SidebarLayout from "@/components/templates/dashboard.sidebar_layout";
import type { SidebarItem } from "@/components/templates/dashboard.sidebar_layout";
import DataTable from "@/components/templates/dashboard.data_table";
import type { DataTableColumn } from "@/components/templates/dashboard.data_table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Button from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Download, FileText, Search, FolderOpen } from "lucide-react";

type FileType = "pdf" | "image" | "spreadsheet" | "doc" | "archive";

type FileRow = FileRecord & {
  name: string;
  project: string;
  type: FileType;
  size: string;
};

const MOCK_FILES: FileRow[] = [
  {
    id: "f1",
    user_id: "u1",
    created_at: "2024-05-02T10:30:00Z",
    name: "Site-Plan-v3.pdf",
    project: "Riverside Office Fit-Out",
    type: "pdf",
    size: "2.4 MB",
  },
  {
    id: "f2",
    user_id: "u1",
    created_at: "2024-05-01T14:12:00Z",
    name: "Facade-Render.png",
    project: "Riverside Office Fit-Out",
    type: "image",
    size: "5.1 MB",
  },
  {
    id: "f3",
    user_id: "u1",
    created_at: "2024-04-28T09:00:00Z",
    name: "Budget-Breakdown.xlsx",
    project: "Warehouse Expansion",
    type: "spreadsheet",
    size: "820 KB",
  },
  {
    id: "f4",
    user_id: "u1",
    created_at: "2024-04-20T16:45:00Z",
    name: "Contract-Signed.docx",
    project: "Warehouse Expansion",
    type: "doc",
    size: "310 KB",
  },
  {
    id: "f5",
    user_id: "u1",
    created_at: "2024-04-18T11:15:00Z",
    name: "Survey-Photos.zip",
    project: "Retail Showroom Refresh",
    type: "archive",
    size: "18.7 MB",
  },
];

const TYPE_LABEL: Record<FileType, string> = {
  pdf: "PDF",
  image: "Image",
  spreadsheet: "Spreadsheet",
  doc: "Document",
  archive: "Archive",
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const sidebarItems: SidebarItem[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Projects", href: "/projects" },
  { label: "Files", href: "/files", active: true },
  { label: "Account", href: "/account" },
];

export default function FilesPage() {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  const projects = useMemo(() => {
    const unique = Array.from(new Set(MOCK_FILES.map((f) => f.project)));
    return unique;
  }, []);

  const filteredFiles = useMemo(() => {
    return MOCK_FILES.filter((file) => {
      const matchesQuery =
        query.trim().length === 0 ||
        file.name.toLowerCase().includes(query.toLowerCase()) ||
        file.project.toLowerCase().includes(query.toLowerCase());

      const matchesTab = activeTab === "all" || file.project === activeTab;

      return matchesQuery && matchesTab;
    });
  }, [query, activeTab]);

  const columns: DataTableColumn<FileRow>[] = [
    {
      key: "name",
      header: "File",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-[var(--color-fg)] bg-[var(--color-muted)]">
              <FileText className="h-4 w-4" />
            </AvatarFallback>
          </Avatar>
          <span className="font-medium text-[var(--color-fg)]">{row.name}</span>
        </div>
      ),
    },
    {
      key: "project",
      header: "Project",
      render: (row) => (
        <span className="text-sm text-[var(--color-muted-foreground)]">{row.project}</span>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (row) => <Badge variant="secondary">{TYPE_LABEL[row.type]}</Badge>,
    },
    {
      key: "size",
      header: "Size",
      render: (row) => (
        <span className="text-sm text-[var(--color-muted-foreground)]">{row.size}</span>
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
      render: () => (
        <Button variant="ghost" size="sm" aria-label="Download file">
          <Download className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <SidebarLayout
      appName="Antronaut Portal"
      items={sidebarItems}
      footer={
        <p className="text-xs text-[var(--color-muted-foreground)]">
          Signed in with your company account
        </p>
      }
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-[var(--color-fg)]">Files</h1>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            Documents and deliverables shared for your projects.
          </p>
        </div>

        <Card className="rounded-[var(--radius-md)]">
          <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-1">
              <CardTitle>All files</CardTitle>
              <CardDescription>
                {filteredFiles.length} of {MOCK_FILES.length} file
                {MOCK_FILES.length === 1 ? "" : "s"} shown
              </CardDescription>
            </div>
            <div className="flex w-full flex-col gap-1 sm:w-72">
              <Label htmlFor="file-search" className="sr-only">
                Search files
              </Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted-foreground)]" />
                <Input
                  id="file-search"
                  placeholder="Search by file or project…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
          </CardHeader>

          <Separator />

          <CardContent className="pt-4">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="flex w-full flex-wrap gap-1 sm:w-auto">
                <TabsTrigger value="all">All</TabsTrigger>
                {projects.map((project) => (
                  <TabsTrigger key={project} value={project}>
                    {project}
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value={activeTab} className="mt-4">
                {filteredFiles.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-2 rounded-[var(--radius-md)] border border-dashed border-[var(--color-border)] px-6 py-12 text-center">
                    <FolderOpen className="h-8 w-8 text-[var(--color-muted-foreground)]" />
                    <p className="text-sm font-medium text-[var(--color-fg)]">No files found</p>
                    <p className="text-sm text-[var(--color-muted-foreground)]">
                      Try adjusting your search or filters.
                    </p>
                  </div>
                ) : (
                  <DataTable<FileRow>
                    columns={columns}
                    rows={filteredFiles}
                    emptyMessage="No files match your search."
                  />
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </SidebarLayout>
  );
}