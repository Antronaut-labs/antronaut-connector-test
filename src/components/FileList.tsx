"use client";

import { useMemo, useState } from "react";
import type { File } from "@/types";
import DataTable from "@/components/templates/dashboard.data_table";
import type { DataTableColumn } from "@/components/templates/dashboard.data_table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import Button from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Search, Download, FileText } from "lucide-react";

/**
 * FileRecord extends the canonical File type with the display metadata
 * a customer portal needs (filename, size, related project, download url).
 * These fields are optional so the component degrades gracefully if the
 * API only returns the bare File shape.
 */
export type FileRecord = File & {
  name?: string;
  size_bytes?: number;
  project_id?: string;
  project_name?: string;
  url?: string;
  mime_type?: string;
};

export interface FileListProps {
  files: FileRecord[];
  emptyMessage?: string;
  onDownload?: (file: FileRecord) => void;
}

function formatBytes(bytes?: number): string {
  if (bytes === undefined || Number.isNaN(bytes)) return "—";
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  );
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Only allow opening http(s) URLs. This prevents javascript:, data:, vbscript:
 * and other script-executing or otherwise dangerous URL schemes from being
 * invoked via window.open when file.url originates from stored/backend data.
 */
function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value, window.location.origin);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export default function FileList({
  files,
  emptyMessage = "No files have been shared with you yet.",
  onDownload,
}: FileListProps): JSX.Element {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return files;
    return files.filter((f) => {
      const name = (f.name ?? f.id).toLowerCase();
      const project = (f.project_name ?? "").toLowerCase();
      return name.includes(q) || project.includes(q);
    });
  }, [files, query]);

  const handleDownload = (file: FileRecord) => {
    if (onDownload) {
      onDownload(file);
      return;
    }
    if (file.url && isSafeHttpUrl(file.url)) {
      window.open(file.url, "_blank", "noopener,noreferrer");
    }
  };

  const columns: DataTableColumn<FileRecord>[] = [
    {
      key: "id",
      header: "Name",
      render: (row) => (
        <div className="flex items-center gap-2">
          <FileText
            className="h-4 w-4 shrink-0 text-[var(--color-muted-foreground)]"
            aria-hidden="true"
          />
          <span className="truncate font-medium text-[var(--color-fg)]">
            {row.name ?? row.id}
          </span>
        </div>
      ),
    },
    {
      key: "project_id",
      header: "Project",
      render: (row) =>
        row.project_name ? (
          <Badge variant="secondary">{row.project_name}</Badge>
        ) : (
          <span className="text-[var(--color-muted-foreground)]">—</span>
        ),
    },
    {
      key: "size_bytes",
      header: "Size",
      render: (row) => (
        <span className="text-sm text-[var(--color-muted-foreground)]">
          {formatBytes(row.size_bytes)}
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
      key: "url",
      header: "",
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleDownload(row)}
          aria-label={`Download ${row.name ?? row.id}`}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span className="ml-2 hidden sm:inline">Download</span>
        </Button>
      ),
    },
  ];

  return (
    <Card className="border-[var(--color-border)]">
      <CardHeader className="gap-4">
        <div className="flex flex-col gap-1">
          <CardTitle>Files</CardTitle>
          <CardDescription>
            Documents and deliverables shared with your company.
          </CardDescription>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="file-search" className="sr-only">
            Search files
          </Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted-foreground)]"
              aria-hidden="true"
            />
            <Input
              id="file-search"
              type="search"
              placeholder="Search files or projects..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Desktop / tablet: table view */}
        <div className="hidden md:block">
          <DataTable
            columns={columns}
            rows={filtered}
            emptyMessage={emptyMessage}
          />
        </div>

        {/* Mobile: card list view */}
        <div className="block md:hidden">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--color-muted-foreground)]">
              {emptyMessage}
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {filtered.map((file) => (
                <li
                  key={file.id}
                  className="rounded-[var(--radius-md)] border border-[var(--color-border)] p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <FileText
                        className="h-4 w-4 shrink-0 text-[var(--color-muted-foreground)]"
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium text-[var(--color-fg)]">
                        {file.name ?? file.id}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDownload(file)}
                      aria-label={`Download ${file.name ?? file.id}`}
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[var(--color-muted-foreground)]">
                    {file.project_name && (
                      <Badge variant="secondary">{file.project_name}</Badge>
                    )}
                    <span>{formatBytes(file.size_bytes)}</span>
                    <span aria-hidden="true">•</span>
                    <span>{formatDate(file.created_at)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}