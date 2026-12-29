"use client";

import { use, useState, useCallback, useEffect } from "react";
import { Sidebar } from "@/components/custom-components/navigation/sidebar";
import { API_URL } from "@/lib/api";
import Cookies from "js-cookie";
import useSWR from "swr";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  Code2,
  Columns2,
  Copy,
  Eye,
  FileCode,
  Folder,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { EditSnippetDialog } from "@/components/custom-components/modal/editSnippet";
import { AddSnippetFileDialog } from "@/components/custom-components/modal/addSnippetFile";
import { DeleteFileAlertDialog } from "@/components/custom-components/modal/alertDeleteFile";
import { DeleteAlertDialog } from "@/components/custom-components/modal/alertDeleteSnippet";
import { PinSnippetButton } from "@/components/custom-components/cards/pin-snippet-button";
import { ShareSnippetDialog } from "@/components/custom-components/modal/shareSnippet";
import { MarkdownPreview } from "@/components/custom-components/markdown/markdown-preview";
import dynamic from "next/dynamic";
import type { Monaco } from "@monaco-editor/react";

const Editor = dynamic(
  () => import("@monaco-editor/react").then((m) => m.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full min-h-[380px] text-zinc-400 bg-[#0d0e12]">
        <Loader2 className="animate-spin mr-2 size-4" aria-hidden="true" />
        <span className="text-sm">Loading editor...</span>
      </div>
    ),
  },
);

interface SnippetFile {
  id: string;
  created_at: string;
  updated_at: string | null;
  snippet_id: string;
  filename: string;
  language: string | null;
  content: string | null;
}

interface SnippetDetail {
  id: string;
  created_at: string;
  updated_at: string | null;
  owner: number;
  title: string;
  description: string;
  framework: string;
  language: string;
  is_pinned?: boolean;
  is_public?: boolean;
  share_id?: string | null;
  snippets_files: SnippetFile[];
  users: {
    username: string;
    email: string;
  };
}

class FetchError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const fetcher = async (url: string) => {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${Cookies.get("token")}`,
    },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new FetchError(
      result.message || "Failed to load snippet.",
      response.status,
    );
  }
  return result.data;
};

function formatRelativeTime(dateString: string | null) {
  if (!dateString) return "Recently";
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days}d ago`;
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function getMonacoLanguage(lang: string | null): string {
  if (!lang) return "plaintext";
  const map: Record<string, string> = {
    typescript: "typescript",
    javascript: "javascript",
    html: "html",
    css: "css",
    json: "json",
    markdown: "markdown",
    python: "python",
    java: "java",
    go: "go",
    rust: "rust",
    sql: "sql",
    shell: "shell",
    yaml: "yaml",
    plaintext: "plaintext",
  };
  return map[lang.toLowerCase()] || "plaintext";
}

function handleEditorBeforeMount(monaco: Monaco) {
  monaco.editor.defineTheme("snipsnip-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "6b7280", fontStyle: "italic" },
      { token: "keyword", foreground: "a5b4fc" },
      { token: "string", foreground: "fcd34d" },
      { token: "number", foreground: "6ee7b7" },
      { token: "type", foreground: "93c5fd" },
    ],
    colors: {
      "editor.background": "#0d0e12",
      "editor.foreground": "#e4e4e7",
      "editorLineNumber.foreground": "#52525b",
      "editorLineNumber.activeForeground": "#a1a1aa",
      "editor.lineHighlightBackground": "#16171f",
      "editor.selectionBackground": "#4f46e544",
      "editorCursor.foreground": "#818cf8",
      "editorWidget.background": "#141519",
      "editorWidget.border": "#27272a",
    },
  });
}

export default function SnippetDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const {
    data: snippet,
    error,
    isLoading,
    mutate,
  } = useSWR<SnippetDetail | null>(`${API_URL}/api/snippets/${id}`, fetcher);

  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [fileDraft, setFileDraft] = useState<{
    fileId: string;
    content?: string;
    filename?: string;
    language?: string;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [markdownMode, setMarkdownMode] = useState<"edit" | "split" | "preview">(
    "split",
  );
  const [pendingFileSwitch, setPendingFileSwitch] =
    useState<SnippetFile | null>(null);

  const selectedFile =
    (selectedFileId
      ? snippet?.snippets_files.find((f) => f.id === selectedFileId)
      : undefined) ?? snippet?.snippets_files[0];

  const activeFileId = selectedFile?.id ?? null;
  const activeDraft =
    fileDraft && activeFileId && fileDraft.fileId === activeFileId
      ? fileDraft
      : null;

  const editorContent = activeDraft?.content ?? selectedFile?.content ?? "";
  const editingFilename = activeDraft?.filename ?? selectedFile?.filename ?? "";
  const editingLanguage =
    activeDraft?.language ?? selectedFile?.language ?? "plaintext";
  const isMarkdownFile = Boolean(
    selectedFile &&
      (editingLanguage.toLowerCase() === "markdown" ||
        editingFilename.toLowerCase().endsWith(".md") ||
        editingFilename.toLowerCase().endsWith(".mdx") ||
        (snippet?.language.toLowerCase() === "markdown" &&
          editingLanguage.toLowerCase() === "plaintext")),
  );
  const hasUnsavedChanges = Boolean(
    activeDraft &&
      (activeDraft.content !== undefined ||
        activeDraft.filename !== undefined ||
        activeDraft.language !== undefined),
  );

  const loadFileIntoEditor = useCallback((file: SnippetFile) => {
    setSelectedFileId(file.id);
    setFileDraft(null);
    setCopied(false);
  }, []);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const handleSelectFile = useCallback(
    (file: SnippetFile) => {
      if (file.id === activeFileId) return;
      if (hasUnsavedChanges) {
        setPendingFileSwitch(file);
        return;
      }
      loadFileIntoEditor(file);
    },
    [activeFileId, hasUnsavedChanges, loadFileIntoEditor],
  );

  const handleEditorChange = useCallback(
    (value: string | undefined) => {
      if (!activeFileId) return;
      setFileDraft((prev) => ({
        fileId: activeFileId,
        filename: prev?.fileId === activeFileId ? prev.filename : undefined,
        language: prev?.fileId === activeFileId ? prev.language : undefined,
        content: value ?? "",
      }));
    },
    [activeFileId],
  );

  const handleSaveFile = useCallback(async () => {
    if (!selectedFile || isSaving) return;
    if (!editingFilename.trim()) {
      toast.error("Filename cannot be empty");
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch(
        `${API_URL}/api/snippet-files/${selectedFile.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Cookies.get("token")}`,
          },
          body: JSON.stringify({
            filename: editingFilename.trim(),
            language:
              editingLanguage === "plaintext" ? undefined : editingLanguage,
            content: editorContent,
          }),
        },
      );

      if (response.ok) {
        toast.success(`Saved ${editingFilename.trim()}`);
        setFileDraft(null);
        mutate();
      } else {
        const result = await response.json().catch(() => ({}));
        toast.error(result.message || "Could not save file");
      }
    } catch {
      toast.error("Could not save file. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }, [
    selectedFile,
    isSaving,
    editingFilename,
    editingLanguage,
    editorContent,
    mutate,
  ]);

  // Ctrl+S / Cmd+S shortcut to save active file
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        if (!selectedFile) return;
        event.preventDefault();
        handleSaveFile();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedFile, handleSaveFile]);

  const handleCopyCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(editorContent);
      setCopied(true);
      toast.success("Code copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  }, [editorContent]);

  const handleFileDeleted = useCallback(
    (deletedId: string) => {
      if (activeFileId === deletedId) {
        const remaining =
          snippet?.snippets_files.filter((f) => f.id !== deletedId) || [];
        if (remaining.length > 0) {
          loadFileIntoEditor(remaining[0]);
        } else {
          setSelectedFileId(null);
          setFileDraft(null);
        }
      }
      mutate();
    },
    [activeFileId, snippet, loadFileIntoEditor, mutate],
  );

  if (isLoading) {
    return (
      <div className="bg-[#0b0c0e] min-h-screen flex flex-col md:flex-row w-full text-zinc-100">
        <Sidebar />
        <main className="flex-1 flex flex-col p-6 md:p-8 gap-5" role="status">
          <span className="sr-only">Loading snippet</span>
          <div className="surface-panel rounded-xl h-20 animate-pulse" />
          <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 min-h-[420px]">
            <div className="md:col-span-3 surface-panel rounded-xl animate-pulse" />
            <div className="md:col-span-9 surface-panel rounded-xl animate-pulse" />
          </div>
        </main>
      </div>
    );
  }

  if (error || !snippet) {
    return (
      <div className="bg-[#0b0c0e] min-h-screen flex flex-col md:flex-row w-full text-zinc-100">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center p-6">
          <div
            role="alert"
            className="surface-panel rounded-2xl p-8 text-center space-y-4 max-w-md w-full"
          >
            <div className="inline-flex p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300">
              <AlertCircle className="size-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-semibold text-white">
                {!error && !snippet
                  ? "Snippet not found"
                  : "Could not load snippet"}
              </h1>
              <p className="text-sm text-zinc-400">
                {error instanceof FetchError && error.status === 401
                  ? "Your session expired. Sign in again to open this snippet."
                  : !error && !snippet
                    ? "This snippet may have been deleted or moved."
                    : error?.message || "Please try again."}
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-1">
              <Button
                asChild
                variant="outline"
                className="h-10 border-white/[0.1] bg-transparent text-zinc-200 hover:bg-white/[0.06]"
              >
                <Link href="/snippets">Back to library</Link>
              </Button>
              {error && (
                <Button
                  type="button"
                  onClick={() => mutate()}
                  className="h-10 bg-[#4f46e5] hover:bg-[#4338ca] text-white gap-2"
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                  Retry
                </Button>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-[#0b0c0e] min-h-dvh md:h-dvh flex flex-col md:flex-row w-full text-zinc-100 md:overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col min-w-0 md:overflow-hidden">
        {/* Top Frosted Workspace Header */}
        <header className="surface-glass-bar shrink-0 px-5 sm:px-7 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-2 text-xs text-zinc-400"
              >
                <Link
                  href="/snippets"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <ArrowLeft className="size-3.5" aria-hidden="true" />
                  <span>My Snippets</span>
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-zinc-200 truncate">{snippet.title}</span>
              </nav>

              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-indigo-500/12 border border-indigo-400/20 text-indigo-400 shrink-0">
                  <Code2 className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-white truncate">
                    {snippet.title}
                  </h1>
                  <p className="text-xs sm:text-sm text-zinc-400 line-clamp-1">
                    {snippet.description}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <span className="text-xs font-medium px-2.5 py-1 bg-indigo-500/15 text-indigo-300 border border-indigo-400/20 rounded-md">
                {snippet.framework}
              </span>
              <span className="text-xs font-medium px-2.5 py-1 bg-white/[0.05] text-zinc-300 border border-white/[0.08] rounded-md">
                {snippet.language}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400 px-1">
                <Clock className="size-3.5" aria-hidden="true" />
                Updated {formatRelativeTime(snippet.updated_at || snippet.created_at)}
              </span>
              <ShareSnippetDialog snippet={snippet} />
              <PinSnippetButton
                snipId={snippet.id}
                snipTitle={snippet.title}
                isPinned={Boolean(snippet.is_pinned)}
                variant="header"
              />
              <EditSnippetDialog snippet={snippet} />
              <DeleteAlertDialog
                snipId={snippet.id}
                snipTitle={snippet.title}
                onDeleted={() => router.push("/snippets")}
              />
            </div>
          </div>
        </header>

        {/* IDE Workspace Split */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 md:overflow-hidden">
          {/* File Explorer Sidebar */}
          <aside
            aria-label="Snippet files"
            className="w-full md:w-64 bg-[#101114] border-b md:border-b-0 md:border-r border-white/[0.07] flex flex-col shrink-0"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07]">
              <span className="text-xs font-semibold text-zinc-200 inline-flex items-center gap-2">
                <Folder className="size-3.5 text-indigo-400" aria-hidden="true" />
                Files ({snippet.snippets_files.length})
              </span>
              <AddSnippetFileDialog
                snippetId={snippet.id}
                onCreated={(newFileId) => {
                  setSelectedFileId(newFileId);
                }}
              />
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1 max-h-56 md:max-h-none">
              {snippet.snippets_files.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 px-4 text-center gap-2 text-zinc-400">
                  <FileCode className="size-7 text-zinc-500" aria-hidden="true" />
                  <p className="text-xs">No files yet. Add one to start editing.</p>
                </div>
              ) : (
                snippet.snippets_files.map((file) => {
                  const isActive = activeFileId === file.id;
                  const showDirtyDot = isActive && hasUnsavedChanges;
                  return (
                    <div
                      key={file.id}
                      className={cn(
                        "relative flex items-center justify-between gap-1 rounded-lg transition-colors group",
                        isActive
                          ? "bg-[#1a1b24] text-white"
                          : "text-zinc-300 hover:bg-white/[0.04] hover:text-white",
                      )}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#6366f1]"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => handleSelectFile(file)}
                        aria-current={isActive ? "true" : undefined}
                        className="flex-1 flex items-center gap-2 px-3 py-2 min-h-[40px] text-left min-w-0"
                      >
                        <FileCode
                          className={cn(
                            "size-4 shrink-0",
                            isActive ? "text-indigo-400" : "text-zinc-400",
                          )}
                          aria-hidden="true"
                        />
                        <span className="text-sm font-mono truncate">
                          {file.filename}
                        </span>
                        {showDirtyDot && (
                          <span
                            className="size-2 rounded-full bg-amber-400 shrink-0 ml-auto"
                            title="Unsaved changes"
                            aria-label="Unsaved changes"
                          />
                        )}
                      </button>
                      <div className="pr-1 shrink-0 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 transition-opacity">
                        <DeleteFileAlertDialog
                          fileId={file.id}
                          filename={file.filename}
                          onDeleted={handleFileDeleted}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </aside>

          {/* Code Editor Panel */}
          <section className="flex-1 flex flex-col min-w-0 min-h-[420px] md:min-h-0 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:pb-0 bg-[#0d0e12]">
            {selectedFile ? (
              <>
                {/* Editor Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-2.5 bg-[#121316] border-b border-white/[0.07] shrink-0">
                  <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
                    <Input
                      value={editingFilename}
                      onChange={(e) => {
                        if (!activeFileId) return;
                        setFileDraft((prev) => ({
                          fileId: activeFileId,
                          content:
                            prev?.fileId === activeFileId
                              ? prev.content
                              : undefined,
                          language:
                            prev?.fileId === activeFileId
                              ? prev.language
                              : undefined,
                          filename: e.target.value,
                        }));
                      }}
                      aria-label="Filename"
                      className="h-9 bg-[#0b0c0e] border-white/[0.1] text-zinc-100 font-mono text-sm sm:max-w-[230px] focus-visible:border-indigo-500 focus-visible:ring-indigo-500/30"
                      placeholder="filename.ts"
                    />
                    <Select
                      value={editingLanguage}
                      onValueChange={(value) => {
                        if (!activeFileId) return;
                        setFileDraft((prev) => ({
                          fileId: activeFileId,
                          content:
                            prev?.fileId === activeFileId
                              ? prev.content
                              : undefined,
                          filename:
                            prev?.fileId === activeFileId
                              ? prev.filename
                              : undefined,
                          language: value,
                        }));
                      }}
                    >
                      <SelectTrigger
                        aria-label="Syntax highlighting language"
                        className="h-9 w-36 bg-[#0b0c0e] border-white/[0.1] text-zinc-200 text-sm"
                      >
                        <SelectValue placeholder="Language" />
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
                          <SelectItem value="plaintext">Plain text</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isMarkdownFile && (
                      <div
                        role="group"
                        aria-label="Markdown view mode"
                        className="inline-flex items-center rounded-lg border border-white/[0.1] bg-[#0b0c0e] p-0.5"
                      >
                        {(
                          [
                            { id: "edit", label: "Edit", icon: Pencil },
                            { id: "split", label: "Split", icon: Columns2 },
                            { id: "preview", label: "Preview", icon: Eye },
                          ] as const
                        ).map(({ id: modeId, label, icon: Icon }) => {
                          const active = markdownMode === modeId;
                          return (
                            <button
                              key={modeId}
                              type="button"
                              onClick={() => setMarkdownMode(modeId)}
                              aria-pressed={active}
                              className={cn(
                                "inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium transition-colors",
                                active
                                  ? "bg-[#1e1f2b] text-white shadow-xs"
                                  : "text-zinc-400 hover:text-zinc-200",
                              )}
                            >
                              <Icon className="size-3.5" aria-hidden="true" />
                              <span>{label}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {hasUnsavedChanges && (
                      <span className="text-xs font-medium text-amber-300 px-2 py-1 rounded-md bg-amber-500/10 border border-amber-400/20">
                        Unsaved
                      </span>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleCopyCode}
                      className="h-9 px-3 border-white/[0.1] bg-white/[0.03] text-zinc-200 hover:bg-white/[0.08] hover:text-white gap-1.5"
                    >
                      {copied ? (
                        <>
                          <Check className="size-3.5 text-emerald-400" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="size-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      onClick={handleSaveFile}
                      disabled={isSaving}
                      className="h-9 px-4 bg-[#4f46e5] hover:bg-[#4338ca] text-white gap-1.5 text-sm font-medium"
                    >
                      {isSaving ? (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Save className="size-3.5" aria-hidden="true" />
                      )}
                      <span>Save</span>
                    </Button>
                  </div>
                </div>

                {/* Monaco Editor / Markdown Preview */}
                <div
                  className={cn(
                    "min-w-0",
                    isMarkdownFile && markdownMode === "split"
                      ? "flex-none md:flex-1 min-h-[400px] md:min-h-0 overflow-y-auto lg:overflow-hidden grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07]"
                      : isMarkdownFile && markdownMode === "preview"
                        ? "flex-1 min-h-[400px] md:min-h-0 overflow-hidden"
                        : "flex-none h-[60dvh] min-h-[380px] w-full md:flex-1 md:h-auto md:min-h-0 overflow-hidden",
                  )}
                >
                  <div
                    className={cn(
                      "w-full min-w-0",
                      isMarkdownFile && markdownMode === "split"
                        ? "h-[420px] lg:h-full lg:min-h-0"
                        : "h-full",
                      isMarkdownFile && markdownMode === "preview" && "hidden",
                    )}
                  >
                    <Editor
                      height="100%"
                      language={
                        isMarkdownFile
                          ? "markdown"
                          : getMonacoLanguage(editingLanguage)
                      }
                      value={editorContent}
                      onChange={handleEditorChange}
                      beforeMount={handleEditorBeforeMount}
                      theme="snipsnip-dark"
                      options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        lineHeight: 22,
                        fontFamily:
                          "var(--font-geist-mono), ui-monospace, SFMono-Regular, monospace",
                        lineNumbers: "on",
                        scrollBeyondLastLine: false,
                        wordWrap: "on",
                        padding: { top: 18, bottom: 48 },
                        automaticLayout: true,
                        smoothScrolling: true,
                        renderLineHighlight: "line",
                        scrollbar: {
                          alwaysConsumeMouseWheel: false,
                        },
                      }}
                    />
                  </div>
                  {isMarkdownFile &&
                    (markdownMode === "split" || markdownMode === "preview") && (
                      <div
                        className={cn(
                          "min-w-0 overflow-hidden bg-[#0d0e12]",
                          markdownMode === "split"
                            ? "min-h-[320px] lg:h-full lg:min-h-0"
                            : "min-h-[300px] h-full md:min-h-0",
                        )}
                      >
                        <MarkdownPreview content={editorContent} />
                      </div>
                    )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
                <div className="p-3 rounded-xl bg-indigo-500/12 border border-indigo-400/20 text-indigo-400">
                  <FileCode className="size-7" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-white">
                    {snippet.snippets_files.length === 0
                      ? "No files in this snippet yet"
                      : "Select a file to edit"}
                  </h2>
                  <p className="text-sm text-zinc-400">
                    {snippet.snippets_files.length === 0
                      ? "Create your first file to start writing code in Monaco."
                      : "Choose any file from the list on the left."}
                  </p>
                </div>
                {snippet.snippets_files.length === 0 && (
                  <AddSnippetFileDialog
                    snippetId={snippet.id}
                    onCreated={(newFileId) => setSelectedFileId(newFileId)}
                  >
                    <Button
                      type="button"
                      className="h-10 px-4 bg-[#4f46e5] hover:bg-[#4338ca] text-white gap-2"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      Add first file
                    </Button>
                  </AddSnippetFileDialog>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Unsaved changes confirmation dialog */}
      <AlertDialog
        open={pendingFileSwitch !== null}
        onOpenChange={(open) => {
          if (!open) setPendingFileSwitch(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white text-lg font-semibold">
              Discard unsaved changes?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400">
              You have unsaved edits in{" "}
              <span className="font-mono text-zinc-100">{editingFilename}</span>.
              Switching to{" "}
              <span className="font-mono text-zinc-100">
                {pendingFileSwitch?.filename}
              </span>{" "}
              will discard them.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-10 border-white/[0.1] bg-transparent text-zinc-200 hover:bg-white/[0.06] hover:text-white">
              Keep editing
            </AlertDialogCancel>
            <AlertDialogAction
              className="h-10 bg-[#4f46e5] hover:bg-[#4338ca] text-white"
              onClick={() => {
                if (pendingFileSwitch) {
                  loadFileIntoEditor(pendingFileSwitch);
                  setPendingFileSwitch(null);
                }
              }}
            >
              Discard and switch
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
