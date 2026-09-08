"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";
import { API_URL } from "@/lib/api";
import Cookies from "js-cookie";
import { useSWRConfig } from "swr";

interface AddSnippetFileDialogProps {
  snippetId: string;
}

export function AddSnippetFileDialog({ snippetId }: AddSnippetFileDialogProps) {
  const { mutate } = useSWRConfig();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    filename: "",
    language: "",
    content: "",
  });

  function resetForm() {
    setFormData({
      filename: "",
      language: "",
      content: "",
    });
  }

  function handleInputChanges({
    name,
    value,
  }: {
    name: string;
    value: string;
  }) {
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  }

  async function handleSubmit() {
    if (!formData.filename) {
      toast.warning("Filename is required", {
        position: "top-center",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/snippet-files/${snippetId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success("File berhasil ditambahkan!", {
          position: "top-center",
        });
        resetForm();
        setOpen(false);

        mutate(
          (key) =>
            typeof key === "string" &&
            key.startsWith(`${API_URL}/api/snippets`),
          undefined,
          { revalidate: true },
        );
      } else {
        toast.error("Gagal menambahkan file");
      }
    } catch {
      toast.error("Failed to add file, Please try again!", {
        position: "top-center",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-[#6366f1] hover:bg-[#4f46e5] text-white flex items-center gap-2 px-4 py-2 rounded-lg font-medium shadow-lg shadow-indigo-500/10 shrink-0 cursor-pointer">
          <Plus className="h-4 w-4" />
          <span className="text-sm">New File</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Add File</DialogTitle>
          <DialogDescription>
            Add a new file to this snippet.
          </DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <Field>
            <Label htmlFor="add-filename">Filename</Label>
            <Input
              id="add-filename"
              name="filename"
              placeholder="index.ts"
              onChange={(e) => handleInputChanges(e.target)}
              value={formData.filename}
            />
          </Field>
          <Field>
            <Label>Language</Label>
            <Select
              value={formData.language}
              onValueChange={(value) =>
                handleInputChanges({ name: "language", value })
              }>
              <SelectTrigger className="w-45">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="typescript">Typescript</SelectItem>
                  <SelectItem value="javascript">Javascript</SelectItem>
                  <SelectItem value="html">HTML</SelectItem>
                  <SelectItem value="css">CSS</SelectItem>
                  <SelectItem value="json">JSON</SelectItem>
                  <SelectItem value="markdown">Markdown</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button type="button" onClick={handleSubmit} disabled={isSubmitting}>
            Add File
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
