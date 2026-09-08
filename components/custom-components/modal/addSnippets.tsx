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

interface DialogAddSnippetProps {
  children?: React.ReactNode;
}

export function DialogAddSnippet({ children }: DialogAddSnippetProps) {
  const { mutate } = useSWRConfig();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    framework: "",
    language: "",
  });

  function resetForm() {
    setFormData({
      title: "",
      description: "",
      framework: "",
      language: "",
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
      const response = await fetch(`${API_URL}/api/snippets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success("Berhasil Menambahkan Snippet!", {
          position: "top-center",
        });
        resetForm();
        setOpen(false);

        mutate(
          (key) =>
            (Array.isArray(key) && key[0] === `${API_URL}/api/snippets`) ||
            (typeof key === "string" && key.startsWith(`${API_URL}/api/snippets`)),
          undefined,
          { revalidate: true },
        );
      } else {
        toast.error("Gagal menambahkan snippet dari database");
      }
    } catch {
      toast.error("Failed to add snippet, Please try again!", {
        position: "top-center",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button className="bg-[#6366f1] hover:bg-[#4f46e5] text-white flex items-center justify-center gap-2 px-4 py-5 rounded-lg font-medium shadow-lg shadow-indigo-500/10 shrink-0">
            <Plus className="h-4 w-4" />
            <span className="text-sm">New Snippet</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Add Snippet</DialogTitle>
          <DialogDescription>
            Add your Snippet over here, enter title, description, framework and language.
          </DialogDescription>
        </DialogHeader>
        <FieldGroup>
          <Field>
            <Label htmlFor="add-title">Snippet Title</Label>
            <Input
              id="add-title"
              name="title"
              placeholder="Auth JWT"
              onChange={(e) => handleInputChanges(e.target)}
              value={formData.title}
            />
          </Field>
          <Field>
            <Label htmlFor="add-description">Snippet Description</Label>
            <Input
              id="add-description"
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
