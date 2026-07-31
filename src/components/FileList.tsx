"use client";

import * as React from "react";
import type { File } from "@/types";
import DataTable from "@/components/templates/dashboard.data_table";
import type { DataTableColumn } from "@/components/templates/dashboard.data_table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FileText, Download, Trash2, MoreVertical } from "lucide-react";
import { format } from "date-fns";

export interface FileListProps {
  files: File[];
  isLoading?: boolean;
  emptyMessage?: string;
  onDownload?: (file: File) => void;
  onDelete?: (file: File) => void;
}

function formatDate(value: string): string {
  try {
    return format(new Date(value), "MMM d, yyyy");
  } catch {
    return value;
  }
}

function shortId(id: string): string {
  return id.length > 8 ? `${id.slice(0, 8)}…` : id;
}

export default function FileList({
  files,
  isLoading = false,
  emptyMessage = "No files have been uploaded yet.",
  onDownload,
  onDelete,
}: FileListProps): React.ReactElement {
  const columns: DataTableColumn<File>[] = [
    {
      key: "id",
      header: "File",
      render: (row) => (
        <div className="flex items-center gap-2 min-w-0">
          <FileText
            className="h-4 w-4 shrink-0 text-[var(--color-muted-foreground)]"
            aria-hidden="true"
          />
          <span className="truncate font-medium text-[var(--color-fg)]">
            {shortId(row.id)}
          </span>
        </div>
      ),
    },
    {
      key: "user_id",
      header: "Owner",
      render: (row) => (
        <Badge variant="secondary" className="font-normal">
          {shortId(row.user_id)}
        </Badge>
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
                aria-label={`Actions for file ${shortId(row.id)}`}
              >
                <MoreVertical className="h-4 w-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onDownload?.(row)}>
                <Download className="mr-2 h-4 w-4" aria-hidden="true" />
                Download
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete?.(row)}>
                <Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-3" role="status" aria-label="Loading files">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 rounded-[var(--radius-md)] border border-[var(--color-border)] p-3"
          >
            <Skeleton className="h-4 w-4 rounded-[var(--radius-sm)]" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-16 ml-auto" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <DataTable
      columns={columns}
      rows={files}
      emptyMessage={emptyMessage}
    />
  );
}