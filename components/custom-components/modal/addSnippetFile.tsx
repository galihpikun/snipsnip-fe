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
import { Loader2, Plus } from "lucide-react";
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

const EXT_TO_LANG: Record<string, string> = {
  ts: "typescript",
  tsx: "typescript",
  js: "javascript",
  jsx: "javascript",
  html: "html",
  css: "css",
  json: "json",
  md: "markdown",
  mdx: "markdown",
  py: "python",
  java: "java",
  go: "go",
  rs: "rust",
  sql: "sql",
  sh: "shell",
  yml: "yaml",
  yaml: "yaml",
};

interface AddSnippetFileDialogProps {
  snippetId: string;
  onCreated?: (fileId: string) => void;
  children?: React.ReactNode;
}

export function AddSnippetFileDialog({
  snippetId,
  onCreated,
  children,
}: AddSnippetFileDialogProps) {
  const { mutate } = useSWRConfig();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [languageTouched, setLanguageTouched] = useState(false);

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
    setLanguageTouched(false);
    setFormError("");
  }

  function handleFilenameChange(filename: string) {
    setFormError("");
    const ext = filename.includes(".")
      ? filename.split(".").pop()?.toLowerCase()
      : undefined;
    const detected = ext ? EXT_TO_LANG[ext] : undefined;

    setFormData((prev) => ({
      ...prev,
      filename,
      language: !languageTouched && detected ? detected : prev.language,
    }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!formData.filename.trim()) {
      setFormError("Enter a filename, for example index.ts.");
      return;
    }

    setIsSubmitting(true);
    setFormError("");
    try {
      const response = await fetch(`${API_URL}/api/snippet-files/${snippetId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
        body: JSON.stringify({
          filename: formData.filename.trim(),
          language: formData.language || undefined,
          content: formData.content,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (response.ok) {
        toast.success("File added");
        const createdId = result?.data?.id as string | undefined;
        resetForm();
        setOpen(false);

        await mutate(
          (key) =>
            (Array.isArray(key) && key[0] === `${API_URL}/api/snippets`) ||
            (typeof key === "string" &&
              key.startsWith(`${API_URL}/api/snippets`)),
          undefined,
          { revalidate: true },
        );

        if (createdId) {
          onCreated?.(createdId);
        }
      } else {
        setFormError(result.message || "Could not add file.");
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
        if (!nextOpen) resetForm();
      }}
    >
      <DialogTrigger asChild>
        {children || (
          <Button
            type="button"
            size="sm"
            className="h-9 bg-[#4f46e5] hover:bg-[#4338ca] text-white flex items-center gap-1.5 px-3 rounded-lg font-medium shrink-0"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            <span>Add file</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-white">
            Add file
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Language is detected from the extension automatically.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <FieldGroup className="gap-4">
            <Field>
              <Label htmlFor="add-filename" className="text-zinc-200">
                Filename
              </Label>
              <Input
                id="add-filename"
                name="filename"
                placeholder="middleware.ts"
                className="h-10 font-mono text-sm bg-[#0b0c0e]/90 border-white/[0.1] text-zinc-100 placeholder:text-zinc-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/30"
                onChange={(e) => handleFilenameChange(e.target.value)}
                value={formData.filename}
                required
              />
            </Field>
            <Field>
              <Label htmlFor="add-file-language" className="text-zinc-200">
                Syntax highlighting
              </Label>
              <Select
                value={formData.language}
                onValueChange={(value) => {
                  setLanguageTouched(true);
                  setFormData((prev) => ({ ...prev, language: value }));
                }}
              >
                <SelectTrigger
                  id="add-file-language"
                  className="w-full h-10 bg-[#0b0c0e]/90 border-white/[0.1] text-zinc-100"
                >
                  <SelectValue placeholder="Choose language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="typescript">TypeScript</SelectItem>
                    <SelectItem value="javascript">JavaScript</SelectItem>
                    <SelectItem value="html">HTML</SelectItem>
                    <SelectItem value="css">CSS</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                    <SelectItem value="markdown">Markdown</SelectItem>
                    <SelectItem value="python">Python</SelectItem>
                    <SelectItem value="java">Java</SelectItem>
                    <SelectItem value="go">Go</SelectItem>
                    <SelectItem value="rust">Rust</SelectItem>
                    <SelectItem value="sql">SQL</SelectItem>
                    <SelectItem value="shell">Shell</SelectItem>
                    <SelectItem value="yaml">YAML</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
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
              Add file
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
