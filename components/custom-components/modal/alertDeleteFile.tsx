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
import { Trash } from "lucide-react";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { useSWRConfig } from "swr";

interface DeleteFileAlertDialogProps {
  fileId: string;
  filename: string;
  onDeleted?: () => void;
}

export function DeleteFileAlertDialog({ fileId, filename, onDeleted }: DeleteFileAlertDialogProps) {
  const { mutate } = useSWRConfig();

  async function removeFile() {
    try {
      await fetch(`${API_URL}/api/snippet-files/${fileId}`, {
        method: "DELETE",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
      });

      toast.success("File berhasil dihapus");

      mutate(
        (key) =>
          typeof key === "string" &&
          key.startsWith(`${API_URL}/api/snippets`),
        undefined,
        { revalidate: true },
      );

      onDeleted?.();
    } catch (error) {
      console.error(error);
      toast.error("File gagal dihapus");
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <div className="text-zinc-500 hover:text-red-500 p-1.5 rounded-md hover:bg-[#222225] transition-colors cursor-pointer">
          <Trash className="h-3.5 w-3.5" />
        </div>
      </AlertDialogTrigger>
      <AlertDialogContent className="bg-[#121214] border-2 border-[#6366F1]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-gray-50">
            Delete file?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-gray-200">
            This will permanently{" "}
            <span className="text-red-500 font-medium">delete</span>{" "}
            <span className="font-mono text-zinc-300">{filename}</span> from
            this snippet.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-red-700 text-white hover:bg-red-900"
            variant="destructive"
            onClick={removeFile}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
