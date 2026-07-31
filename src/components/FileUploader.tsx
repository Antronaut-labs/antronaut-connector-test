"use client";

import { useCallback, useRef, useState } from "react";
import type { File as UploadedFile } from "@/types";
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
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

type UploadStatus = "pending" | "uploading" | "done" | "error";

interface PendingFile {
  localId: string;
  file: globalThis.File;
  progress: number;
  status: UploadStatus;
  error?: string;
}

export interface FileUploaderProps {
  projectId?: string;
  accept?: string;
  multiple?: boolean;
  maxSizeMb?: number;
  onUploadComplete?: (files: UploadedFile[]) => void;
}

const DEFAULT_MAX_SIZE_MB = 25;

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );
  const value = bytes / Math.pow(1024, exponent);
  return `${value.toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

function makeLocalId(): string {
  return `local_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

export default function FileUploader({
  projectId,
  accept,
  multiple = true,
  maxSizeMb = DEFAULT_MAX_SIZE_MB,
  onUploadComplete,
}: FileUploaderProps) {
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const maxSizeBytes = maxSizeMb * 1024 * 1024;

  const addFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      setFormError(null);

      const incoming = Array.from(fileList);
      const oversized = incoming.filter((f) => f.size > maxSizeBytes);

      if (oversized.length > 0) {
        setFormError(
          `${oversized.length} file(s) exceed the ${maxSizeMb}MB limit and were skipped.`
        );
      }

      const accepted = incoming.filter((f) => f.size <= maxSizeBytes);

      setPendingFiles((prev) => [
        ...prev,
        ...accepted.map((file) => ({
          localId: makeLocalId(),
          file,
          progress: 0,
          status: "pending" as UploadStatus,
        })),
      ]);
    },
    [maxSizeBytes, maxSizeMb]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const removeFile = useCallback((localId: string) => {
    setPendingFiles((prev) => prev.filter((f) => f.localId !== localId));
  }, []);

  const simulateUpload = useCallback((localId: string) => {
    return new Promise<void>((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 20) + 10;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          setPendingFiles((prev) =>
            prev.map((f) =>
              f.localId === localId
                ? { ...f, progress: 100, status: "done" }
                : f
            )
          );
          resolve();
        } else {
          setPendingFiles((prev) =>
            prev.map((f) =>
              f.localId === localId ? { ...f, progress } : f
            )
          );
        }
      }, 150);
    });
  }, []);

  const handleUploadAll = useCallback(async () => {
    const toUpload = pendingFiles.filter((f) => f.status === "pending");
    if (toUpload.length === 0) return;

    setPendingFiles((prev) =>
      prev.map((f) =>
        f.status === "pending" ? { ...f, status: "uploading" } : f
      )
    );

    await Promise.all(toUpload.map((f) => simulateUpload(f.localId)));

    const now = new Date().toISOString();
    const uploaded: UploadedFile[] = toUpload.map((f) => ({
      id: makeLocalId(),
      user_id: projectId ?? "current-user",
      created_at: now,
    }));

    onUploadComplete?.(uploaded);
  }, [pendingFiles, simulateUpload, onUploadComplete, projectId]);

  const openFileDialog = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const hasPending = pendingFiles.some((f) => f.status === "pending");
  const isUploading = pendingFiles.some((f) => f.status === "uploading");

  return (
    <Card className="w-full border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-fg)]">
      <CardHeader>
        <CardTitle className="text-base font-semibold">
          Upload files
        </CardTitle>
        <CardDescription>
          Drag and drop files here, or browse to select. Max {maxSizeMb}MB
          per file.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload files by dragging and dropping or pressing enter to browse"
          onClick={openFileDialog}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openFileDialog();
            }
          }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={cn(
            "flex flex-col items-center justify-center gap-2 rounded-[var(--radius-md)] border-2 border-dashed px-4 py-10 text-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]",
            isDragging
              ? "border-[var(--color-primary)] bg-[var(--color-accent)]"
              : "border-[var(--color-border)] hover:border-[var(--color-primary)]"
          )}
        >
          <UploadCloud
            className="h-8 w-8 text-[var(--color-muted-foreground)]"
            aria-hidden="true"
          />
          <p className="text-sm font-medium">
            Drop files here or{" "}
            <span className="text-[var(--color-primary)] underline">
              browse
            </span>
          </p>
          <p className="text-xs text-[var(--color-muted-foreground)]">
            {multiple ? "Multiple files supported" : "Single file only"}
          </p>
          <Label htmlFor="file-uploader-input" className="sr-only">
            Choose files to upload
          </Label>
          <input
            ref={inputRef}
            id="file-uploader-input"
            type="file"
            className="hidden"
            accept={accept}
            multiple={multiple}
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        {formError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <AlertTitle>Some files were skipped</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        {pendingFiles.length > 0 && (
          <ul className="flex flex-col gap-2" aria-label="Selected files">
            {pendingFiles.map((pf) => (
              <li
                key={pf.localId}
                className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] p-3"
              >
                <FileText
                  className="h-5 w-5 flex-shrink-0 text-[var(--color-muted-foreground)]"
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">
                      {pf.file.name}
                    </span>
                    <Badge
                      variant={
                        pf.status === "done"
                          ? "default"
                          : pf.status === "error"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {pf.status === "done"
                        ? "Uploaded"
                        : pf.status === "uploading"
                        ? "Uploading"
                        : pf.status === "error"
                        ? "Failed"
                        : "Pending"}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--color-muted-foreground)]">
                    {formatBytes(pf.file.size)}
                  </p>
                  {pf.status === "uploading" || pf.status === "done" ? (
                    <Progress value={pf.progress} max={100} className="mt-2" />
                  ) : null}
                </div>
                {pf.status === "done" ? (
                  <CheckCircle2
                    className="h-5 w-5 flex-shrink-0 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                ) : pf.status === "uploading" ? (
                  <Loader2
                    className="h-5 w-5 flex-shrink-0 animate-spin text-[var(--color-muted-foreground)]"
                    aria-hidden="true"
                  />
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Remove ${pf.file.name}`}
                    onClick={() => removeFile(pf.localId)}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setPendingFiles([])}
          disabled={pendingFiles.length === 0 || isUploading}
        >
          Clear
        </Button>
        <Button
          type="button"
          onClick={handleUploadAll}
          disabled={!hasPending || isUploading}
        >
          {isUploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              Uploading...
            </>
          ) : (
            "Upload"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}