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

export function DeleteAlertDialog({snipId} : any) {
  const { mutate } = useSWRConfig();

  async function removePost(snipId: any) {
    try {
      await fetch(`${API_URL}/api/snippets/${snipId}`, {
        method: "DELETE",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
      });

      toast.success("Snippet berhasil dihapus");
     mutate(
    (key) => Array.isArray(key) && key[0] === `${API_URL}/api/snippets`,
    undefined,
    { revalidate: true }
  );

    } catch (error) {
      console.error(error);
      toast.error("Snippet gagal dihapus");
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <div className="text-zinc-500 hover:text-red-500 p-2 rounded-md hover:bg-[#222225] transition-colors">
          <Trash className="h-4 w-4" />
        </div>
      </AlertDialogTrigger>
      <AlertDialogContent className="bg-[#121214] border-2 border-[#6366F1]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-gray-50">
            Are you absolutely sure?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-gray-200">
            This action cannot be undone. this snippet will be permanentlu{" "}
            <span className="text-red-500 font-medium">deleted</span> from our
            database. its gon be gone nga.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-red-700 text-white hover:bg-red-900"
            variant="destructive"
            onClick={() => removePost(snipId)}>
            Continue
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
