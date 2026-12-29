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
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Pencil } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { API_URL } from "@/lib/api";
import Cookies from "js-cookie";
import { useSWRConfig } from "swr";

const FRAMEWORK_PRESETS = [
  "Next.js",
  "React",
  "React Native",
  "Express.js",
  "Node.js",
  "NestJS",
];

const LANGUAGE_PRESETS = [
  "Typescript",
  "Javascript",
  "Python",
  "Go",
  "Rust",
  "SQL",
  "Markdown",
];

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
  const [formError, setFormError] = useState("");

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
    setFormError("");
  }

  function handleFieldChange(name: keyof typeof formData, value: string) {
    setFormError("");
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.framework.trim() ||
      !formData.language.trim()
    ) {
      setFormError("Fill in the title, description, framework, and language.");
      return;
    }

    setIsSubmitting(true);
    setFormError("");
    try {
      const response = await fetch(`${API_URL}/api/snippets/${snippet.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          description: formData.description.trim(),
          framework: formData.framework.trim(),
          language: formData.language.trim(),
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (response.ok) {
        toast.success("Snippet updated");
        setOpen(false);

        mutate(
          (key) =>
            (Array.isArray(key) && key[0] === `${API_URL}/api/snippets`) ||
            (typeof key === "string" &&
              key.startsWith(`${API_URL}/api/snippets`)),
          undefined,
          { revalidate: true },
        );
      } else {
        setFormError(result.message || "Could not update snippet.");
      }
    } catch {
      setFormError("Network error. Check your connection and try again.");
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
          type="button"
          variant="outline"
          size="sm"
          className="h-9 border-white/[0.1] bg-white/[0.03] text-zinc-200 hover:text-white hover:bg-white/[0.07] gap-1.5"
        >
          <Pencil className="size-3.5" aria-hidden="true" />
          <span>Edit</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-white">
            Edit snippet
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Update the title, description, framework, or language.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <FieldGroup className="gap-4">
            <Field>
              <Label htmlFor="edit-title" className="text-zinc-200">
                Title
              </Label>
              <Input
                id="edit-title"
                name="title"
                placeholder="JWT auth middleware"
                className="h-10 bg-[#0b0c0e]/90 border-white/[0.1] text-zinc-100 placeholder:text-zinc-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/30"
                onChange={(e) => handleFieldChange("title", e.target.value)}
                value={formData.title}
                required
              />
            </Field>

            <Field>
              <Label htmlFor="edit-description" className="text-zinc-200">
                Description
              </Label>
              <Textarea
                id="edit-description"
                name="description"
                rows={3}
                placeholder="Short note explaining when and how to reuse this snippet."
                className="bg-[#0b0c0e]/90 border-white/[0.1] text-zinc-100 placeholder:text-zinc-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/30 resize-none"
                onChange={(e) => handleFieldChange("description", e.target.value)}
                value={formData.description}
                required
              />
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field>
                <Label htmlFor="edit-framework" className="text-zinc-200">
                  Framework
                </Label>
                <Input
                  id="edit-framework"
                  name="framework"
                  placeholder="e.g. Express.js"
                  className="h-10 bg-[#0b0c0e]/90 border-white/[0.1] text-zinc-100 placeholder:text-zinc-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/30"
                  onChange={(e) => handleFieldChange("framework", e.target.value)}
                  value={formData.framework}
                  required
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {FRAMEWORK_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleFieldChange("framework", preset)}
                      className={`text-xs px-2 py-1 rounded-md border transition-colors ${
                        formData.framework === preset
                          ? "bg-indigo-500/20 border-indigo-400/50 text-indigo-200"
                          : "bg-white/[0.03] border-white/[0.08] text-zinc-300 hover:bg-white/[0.07] hover:text-white"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </Field>

              <Field>
                <Label htmlFor="edit-language" className="text-zinc-200">
                  Language
                </Label>
                <Input
                  id="edit-language"
                  name="language"
                  placeholder="e.g. Typescript"
                  className="h-10 bg-[#0b0c0e]/90 border-white/[0.1] text-zinc-100 placeholder:text-zinc-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/30"
                  onChange={(e) => handleFieldChange("language", e.target.value)}
                  value={formData.language}
                  required
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {LANGUAGE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleFieldChange("language", preset)}
                      className={`text-xs px-2 py-1 rounded-md border transition-colors ${
                        formData.language === preset
                          ? "bg-indigo-500/20 border-indigo-400/50 text-indigo-200"
                          : "bg-white/[0.03] border-white/[0.08] text-zinc-300 hover:bg-white/[0.07] hover:text-white"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          </FieldGroup>

          {formError && (
            <p role="alert" className="text-sm text-red-300 bg-red-500/10 border border-red-500/25 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="h-10 border-white/[0.1] bg-transparent text-zinc-200 hover:bg-white/[0.06] hover:text-white"
              >
                Cancel
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 bg-[#4f46e5] hover:bg-[#4338ca] text-white gap-2"
            >
              {isSubmitting && (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              )}
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
