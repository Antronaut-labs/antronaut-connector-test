"use client";

import { useMemo, useState } from "react";
import type { File } from "@/types";
import DataTable from "@/components/templates/dashboard.data_table";
import type { DataTableColumn } from "@/components/templates/dashboard.data_table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Download, MoreVertical, Search, Trash2, FileText } from "lucide-react";

export interface FileItem extends File {
  name: string;
  size?: number;
  url?: string;
  project_name?: string;
}

export interface FileListProps {
  files: FileItem[];
  onDelete?: (id: string) => void;
  onDownload?: (file: FileItem) => void;
  emptyMessage?: string;
}

function formatBytes(bytes?: number): string {
  if (bytes === undefined || bytes === null) return "—";
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, exponent);
  return `${value.toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getExtension(name: string): string {
  const parts = name.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : "FILE";
}

export default function FileList({
  files,
  onDelete,
  onDownload,
  emptyMessage = "No files uploaded yet.",
}: FileListProps): JSX.Element {
  const [query, setQuery] = useState("");

  const filteredFiles = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return files;
    return files.filter((file) =>
      [file.name, file.project_name]
        .filter(Boolean)
        .some((field) => (field as string).toLowerCase().includes(trimmed))
    );
  }, [files, query]);

  const columns: DataTableColumn<FileItem>[] = [
    {
      key: "name",
      header: "File",
      render: (row) => (
        <div className="flex items-center gap-2 min-w-0">
          <FileText
            className="h-4 w-4 shrink-0 text-[var(--color-muted-foreground)]"
            aria-hidden="true"
          />
          <span className="truncate font-medium text-[var(--color-fg)]">
            {row.name}
          </span>
          <Badge variant="secondary" className="hidden shrink-0 sm:inline-flex">
            {getExtension(row.name)}
          </Badge>
        </div>
      ),
    },
    {
      key: "project_name",
      header: "Project",
      render: (row) => (
        <span className="text-sm text-[var(--color-muted-foreground)]">
          {row.project_name ?? "—"}
        </span>
      ),
    },
    {
      key: "size",
      header: "Size",
      render: (row) => (
        <span className="text-sm text-[var(--color-muted-foreground)]">
          {formatBytes(row.size)}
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
      key: "id",
      header: "",
      render: (row) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Actions for ${row.name}`}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDownload?.(row)}
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDelete?.(row.id)}
                className="text-[var(--color-destructive)] focus:text-[var(--color-destructive)]"
              >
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
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2 sm:max-w-xs">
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
            placeholder="Search files..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <DataTable<FileItem>
        columns={columns}
        rows={filteredFiles}
        emptyMessage={emptyMessage}
      />
    </div>
  );
}