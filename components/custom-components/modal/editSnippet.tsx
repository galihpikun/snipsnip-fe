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
import { Pencil } from "lucide-react";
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

interface EditSnippetDialogProps {
  snippet: {
    id: string;
    title: string;
    description: string;
    framework: string;
    language: string;
  };
}

export function EditSnippetDialog({ snippet }: EditSnippetDialogProps) {
  const { mutate } = useSWRConfig();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: snippet.title,
    description: snippet.description,
    framework: snippet.framework,
    language: snippet.language,
  });

  function resetToSnippet() {
    setFormData({
      title: snippet.title,
      description: snippet.description,
      framework: snippet.framework,
      language: snippet.language,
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
    if (
      !formData.title ||
      !formData.description ||
      !formData.framework ||
      !formData.language
    ) {
      toast.warning("Please fill in all the fields", {
        position: "top-center",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/snippets/${snippet.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success("Snippet berhasil diperbarui!", {
          position: "top-center",
        });
        setOpen(false);

        mutate(
          (key) =>
            typeof key === "string" &&
            key.startsWith(`${API_URL}/api/snippets`),
          undefined,
          { revalidate: true },
        );
      } else {
        toast.error("Gagal memperbarui snippet");
      }
    } catch {
      toast.error("Failed to update snippet, Please try again!", {
        position: "top-center",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) resetToSnippet();
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="text-zinc-400 hover:text-white hover:bg-[#222225] cursor-pointer"
        >
          <Pencil className="h-4 w-4" />
          <span className="text-sm">Edit</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Edit Snippet</DialogTitle>
          <DialogDescription>
            Update your snippet information below.
          </DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <Field>
            <Label htmlFor="edit-title">Snippet Title</Label>
            <Input
              id="edit-title"
              name="title"
              placeholder="Auth JWT"
              onChange={(e) => handleInputChanges(e.target)}
              value={formData.title}
            />
          </Field>
          <Field>
            <Label htmlFor="edit-description">Snippet Description</Label>
            <Input
              id="edit-description"
              name="description"
              placeholder="Authentikasi JWT untuk backend"
              onChange={(e) => handleInputChanges(e.target)}
              value={formData.description}
            />
          </Field>

          <Field>
            <Label>Framework</Label>
            <Select
              value={formData.framework}
              onValueChange={(value) =>
                handleInputChanges({ name: "framework", value })
              }>
              <SelectTrigger className="w-45">
                <SelectValue placeholder="Framework" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="React Native" className="text-emerald-400">
                    React Native
                  </SelectItem>
                  <SelectItem value="Express.js" className="text-yellow-400">
                    Express.js
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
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
                  <SelectItem value="Typescript" className="text-emerald-400">
                    Typescript
                  </SelectItem>
                  <SelectItem value="Javascript" className="text-yellow-400">
                    Javascript
                  </SelectItem>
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
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
