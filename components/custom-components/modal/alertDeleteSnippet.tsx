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

interface DeleteAlertDialogProps {
  snippetId: string;
  snippetTitle?: string;
  onDeleted?: () => void;
}

export function DeleteAlertDialog({
  snippetId,
  snippetTitle,
  onDeleted,
}: DeleteAlertDialogProps) {
  const { mutate } = useSWRConfig();
  const [isDeleting, setIsDeleting] = useState(false);

  async function deleteSnippet(targetSnippetId: string) {
    setIsDeleting(true);
    try {
      const response = await fetch(
        `${API_URL}/api/snippets/${targetSnippetId}`,
        {
          method: "DELETE",
          cache: "no-store",
          headers: {
            Authorization: `Bearer ${Cookies.get("token")}`,
          },
        },
      );

      if (response.ok) {
        toast.success("Snippet deleted");
        mutate(
          (key) =>
            (Array.isArray(key) && key[0] === `${API_URL}/api/snippets`) ||
            (typeof key === "string" &&
              key.startsWith(`${API_URL}/api/snippets`)),
          undefined,
          { revalidate: true },
        );
        onDeleted?.();
      } else {
        const result = await response.json().catch(() => ({}));
        toast.error(result.message || "Could not delete snippet");
      }
    } catch {
      toast.error("Could not delete snippet. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button
          type="button"
          aria-label={
            snippetTitle ? `Delete ${snippetTitle}` : "Delete snippet"
          }
          className="inline-flex size-9 items-center justify-center rounded-lg text-zinc-400 hover:text-red-300 hover:bg-red-500/10 transition-colors shrink-0"
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-white text-lg font-semibold">
            Delete snippet?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-zinc-400">
            This removes{" "}
            {snippetTitle ? (
              <span className="text-zinc-100 font-medium">{snippetTitle}</span>
            ) : (
              "this snippet"
            )}{" "}
            and all of its files permanently. You cannot undo this.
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
            onClick={() => deleteSnippet(snippetId)}
          >
            {isDeleting && (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            )}
            Delete snippet
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
