"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { API_URL } from "@/lib/api";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { useSWRConfig } from "swr";
import { useState } from "react";

interface DeleteFileAlertDialogProps {
  fileId: string;
  filename: string;
  onDeleted?: (fileId: string) => void;
}

export function DeleteFileAlertDialog({
  fileId,
  filename,
  onDeleted,
}: DeleteFileAlertDialogProps) {
  const { mutate } = useSWRConfig();
  const [isDeleting, setIsDeleting] = useState(false);

  async function removeFile() {
    setIsDeleting(true);
    try {
      const response = await fetch(`${API_URL}/api/snippet-files/${fileId}`, {
        method: "DELETE",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        toast.error(result.message || "Could not delete file");
        return;
      }

      toast.success(`Deleted ${filename}`);

      mutate(
        (key) =>
          (Array.isArray(key) && key[0] === `${API_URL}/api/snippets`) ||
          (typeof key === "string" &&
            key.startsWith(`${API_URL}/api/snippets`)),
        undefined,
        { revalidate: true },
      );

      onDeleted?.(fileId);
    } catch {
      toast.error("Could not delete file. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button
          type="button"
          aria-label={`Delete ${filename}`}
          className="inline-flex size-8 items-center justify-center rounded-md text-zinc-400 hover:text-red-300 hover:bg-red-500/10 transition-colors shrink-0"
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-white text-lg font-semibold">
            Delete file?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-zinc-400">
            This removes{" "}
            <span className="font-mono text-zinc-100">{filename}</span> from
            this snippet permanently. You cannot undo this.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-10 border-white/[0.1] bg-transparent text-zinc-200 hover:bg-white/[0.06] hover:text-white">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            className="h-10 bg-red-600 text-white hover:bg-red-700 gap-2"
            variant="destructive"
            disabled={isDeleting}
            onClick={removeFile}
          >
            {isDeleting && (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            )}
            Delete file
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
