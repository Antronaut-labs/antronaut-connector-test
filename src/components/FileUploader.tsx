"use client";

import { useCallback, useRef, useState } from "react";
import type { ChangeEvent, DragEvent } from "react";
import type { File as FileRecord } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { UploadCloud, FileText, X, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadItem {
  id: string;
  name: string;
  size: number;
  progress: number;
  status: "uploading" | "done" | "error";
}

export interface FileUploaderProps {
  projectId?: string;
  onUploadComplete?: (files: FileRecord[]) => void;
  maxSizeMb?: number;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export default function FileUploader({
  projectId,
  onUploadComplete,
  maxSizeMb = 25,
}: FileUploaderProps) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const simulateUpload = useCallback(
    (id: string) => {
      const interval = setInterval(() => {
        setItems((prev) => {
          const next = prev.map((item) => {
            if (item.id !== id || item.status !== "uploading") return item;
            const nextProgress = Math.min(item.progress + 20, 100);
            return {
              ...item,
              progress: nextProgress,
              status: nextProgress >= 100 ? "done" : "uploading",
            } as UploadItem;
          });
          const target = next.find((item) => item.id === id);
          if (target && target.status === "done") {
            clearInterval(interval);
            const record: FileRecord = {
              id,
              user_id: projectId ?? "",
              created_at: new Date().toISOString(),
            };
            onUploadComplete?.([record]);
          }
          return next;
        });
      }, 300);
    },
    [onUploadComplete, projectId]
  );

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      setError(null);
      const maxBytes = maxSizeMb * 1024 * 1024;
      const accepted: UploadItem[] = [];

      Array.from(fileList).forEach((file) => {
        if (file.size > maxBytes) {
          setError(`"${file.name}" exceeds the ${maxSizeMb}MB limit.`);
          return;
        }
        accepted.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          size: file.size,
          progress: 0,
          status: "uploading",
        });
      });

      if (accepted.length === 0) return;

      setItems((prev) => [...accepted, ...prev]);
      accepted.forEach((item) => simulateUpload(item.id));
    },
    [maxSizeMb, simulateUpload]
  );

  const onDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const onDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      handleFiles(e.target.files);
      e.target.value = "";
    },
    [handleFiles]
  );

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-[var(--font-heading)] text-lg">
          Upload files
        </CardTitle>
        <CardDescription>
          Drag and drop files here, or browse from your device. Max {maxSizeMb}MB per file.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload files"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-[var(--radius-md)] border-2 border-dashed p-8 text-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]",
            isDragging
              ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5"
              : "border-[var(--color-border)] bg-[var(--color-muted)]/30"
          )}
        >
          <UploadCloud
            className="h-8 w-8 text-[var(--color-muted-foreground)]"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-[var(--color-fg)]">
            {isDragging ? "Drop files to upload" : "Click or drag files to this area"}
          </p>
          <p className="text-xs text-[var(--color-muted-foreground)]">
            PDF, images, spreadsheets, and documents accepted
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="sr-only"
            onChange={onInputChange}
            aria-hidden="true"
          />
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Upload error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {items.length > 0 && (
          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] p-3"
              >
                <FileText
                  className="h-5 w-5 shrink-0 text-[var(--color-muted-foreground)]"
                  aria-hidden="true"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-[var(--color-fg)]">
                      {item.name}
                    </span>
                    <span className="shrink-0 text-xs text-[var(--color-muted-foreground)]">
                      {formatBytes(item.size)}
                    </span>
                  </div>
                  <Progress value={item.progress} max={100} className="h-1.5" />
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {item.status === "done" ? (
                    <Badge variant="secondary" className="gap-1">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Done
                    </Badge>
                  ) : (
                    <Badge variant="outline">{item.progress}%</Badge>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeItem(item.id)}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <CardFooter className="justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => inputRef.current?.click()}
        >
          Browse files
        </Button>
      </CardFooter>
    </Card>
  );
}