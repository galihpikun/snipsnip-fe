"use client";

import { use, useState, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import useSWR from "swr";
import type { Monaco } from "@monaco-editor/react";
import {
  AlertCircle,
  Check,
  Clock,
  Code2,
  Copy,
  Eye,
  FileCode,
  Folder,
  Globe,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { API_URL } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { MarkdownPreview } from "@/components/custom-components/markdown/markdown-preview";

const Editor = dynamic(
  () => import("@monaco-editor/react").then((m) => m.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full min-h-[380px] text-zinc-400 bg-[#0d0e12]">
        <Loader2 className="animate-spin mr-2 size-4" aria-hidden="true" />
        <span className="text-sm">Loading code viewer...</span>
      </div>
    ),
  },
);

interface SharedSnippetFile {
  id: string;
  filename: string;
  language: string | null;
  content: string | null;
  created_at: string;
  updated_at: string | null;
}

interface SharedSnippetDetail {
  id: string;
  created_at: string;
  updated_at: string | null;
  title: string;
  description: string;
  framework: string;
  language: string;
  users: {
    username: string;
  };
  snippets_files: SharedSnippetFile[];
}

class FetchError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const publicFetcher = async (url: string) => {
  const response = await fetch(url);
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new FetchError(
      result.message || "Shared snippet could not be loaded.",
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

export default function SharedSnippetPage({
  params,
}: {
  params: Promise<{ shareId: string }>;
}) {
  const { shareId } = use(params);

  const {
    data: snippet,
    error,
    isLoading,
    mutate,
  } = useSWR<SharedSnippetDetail>(
    `${API_URL}/api/snippets/shared/${shareId}`,
    publicFetcher,
  );

  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [markdownView, setMarkdownView] = useState<"preview" | "code">(
    "preview",
  );

  const selectedFile =
    (selectedFileId
      ? snippet?.snippets_files.find((f) => f.id === selectedFileId)
      : undefined) ?? snippet?.snippets_files[0];

  const fileContent = selectedFile?.content ?? "";
  const fileLanguage = selectedFile?.language ?? "plaintext";
  const isMarkdownFile = Boolean(
    selectedFile &&
      (fileLanguage.toLowerCase() === "markdown" ||
        selectedFile.filename.toLowerCase().endsWith(".md") ||
        selectedFile.filename.toLowerCase().endsWith(".mdx") ||
        (snippet?.language.toLowerCase() === "markdown" &&
          fileLanguage.toLowerCase() === "plaintext")),
  );

  const handleCopyCode = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(fileContent);
      setCopied(true);
      toast.success("Code copied to clipboard");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  }, [fileContent]);

  if (isLoading) {
    return (
      <div className="bg-[#0b0c0e] min-h-screen flex flex-col text-zinc-100 p-5 sm:p-8 gap-5">
        <span className="sr-only">Loading shared snippet</span>
        <div className="surface-panel rounded-xl h-24 animate-pulse" />
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 min-h-[420px]">
          <div className="md:col-span-3 surface-panel rounded-xl animate-pulse" />
          <div className="md:col-span-9 surface-panel rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !snippet) {
    const isNotFound = error instanceof FetchError && error.status === 404;
    return (
      <div className="bg-[#0b0c0e] min-h-screen flex items-center justify-center p-6 text-zinc-100">
        <div
          role="alert"
          className="surface-panel rounded-2xl p-8 text-center space-y-4 max-w-md w-full"
        >
          <div className="inline-flex p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300">
            <AlertCircle className="size-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-semibold text-white">
              {isNotFound || !snippet
                ? "Shared snippet unavailable"
                : "Could not load snippet"}
            </h1>
            <p className="text-sm text-zinc-400">
              {isNotFound || !snippet
                ? "This link may be invalid or the owner has turned off sharing."
                : error?.message || "Please try again in a moment."}
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-1">
            {!isNotFound && (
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
      </div>
    );
  }

  return (
    <div className="bg-[#0b0c0e] min-h-dvh md:h-dvh flex flex-col w-full text-zinc-100 md:overflow-hidden">
      {/* Compact Read-Only Header */}
      <header className="surface-glass-bar shrink-0 px-5 sm:px-7 py-4">
        <div className="mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-xs font-semibold text-white hover:text-indigo-300 transition-colors"
              >
                <span className="flex size-6 items-center justify-center rounded-md bg-indigo-500/15 border border-indigo-500/25 text-indigo-400">
                  <Code2 className="size-3.5" aria-hidden="true" />
                </span>
                <span>SnipSnip</span>
              </Link>
              <span className="text-zinc-600" aria-hidden="true">
                /
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-400/20">
                <Globe className="size-3" aria-hidden="true" />
                Shared view
              </span>
            </div>

            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-white truncate">
                {snippet.title}
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 line-clamp-2">
                {snippet.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <span className="text-xs font-medium px-2.5 py-1 bg-indigo-500/15 text-indigo-300 border border-indigo-400/20 rounded-md">
              {snippet.framework}
            </span>
            <span className="text-xs font-medium px-2.5 py-1 bg-white/[0.05] text-zinc-300 border border-white/[0.08] rounded-md">
              {snippet.language}
            </span>
            <span className="text-xs text-zinc-400 px-1">
              by <span className="text-zinc-200">{snippet.users.username}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400 px-1">
              <Clock className="size-3.5" aria-hidden="true" />
              Updated{" "}
              {formatRelativeTime(snippet.updated_at || snippet.created_at)}
            </span>
          </div>
        </div>
      </header>

      {/* Read-Only Split Viewer */}
      <main className="flex-1 flex flex-col md:flex-row min-h-0 md:overflow-hidden">
        {/* File List */}
        <aside
          aria-label="Snippet files"
          className="w-full md:w-64 bg-[#101114] border-b md:border-b-0 md:border-r border-white/[0.07] flex flex-col shrink-0"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07]">
            <span className="text-xs font-semibold text-zinc-200 inline-flex items-center gap-2">
              <Folder className="size-3.5 text-indigo-400" aria-hidden="true" />
              Files ({snippet.snippets_files.length})
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1 max-h-56 md:max-h-none">
            {snippet.snippets_files.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 px-4 text-center gap-2 text-zinc-400">
                <FileCode
                  className="size-7 text-zinc-500"
                  aria-hidden="true"
                />
                <p className="text-xs">No files in this snippet.</p>
              </div>
            ) : (
              snippet.snippets_files.map((file) => {
                const isActive = selectedFile?.id === file.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => {
                      setSelectedFileId(file.id);
                      setCopied(false);
                    }}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "relative w-full flex items-center gap-2 px-3 py-2 min-h-[40px] text-left rounded-lg transition-colors",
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
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Code Viewer Panel */}
        <section className="flex-1 flex flex-col min-w-0 min-h-[420px] md:min-h-0 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:pb-0 bg-[#0d0e12]">
          {selectedFile ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#121316] border-b border-white/[0.07] shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileCode
                    className="size-4 text-indigo-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-sm text-zinc-100 truncate">
                    {selectedFile.filename}
                  </span>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-white/[0.05] text-zinc-300 border border-white/[0.08] capitalize shrink-0">
                    {isMarkdownFile ? "Markdown" : fileLanguage}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isMarkdownFile && (
                    <div
                      role="group"
                      aria-label="Markdown display mode"
                      className="inline-flex items-center rounded-lg border border-white/[0.1] bg-[#0b0c0e] p-0.5"
                    >
                      <button
                        type="button"
                        onClick={() => setMarkdownView("preview")}
                        aria-pressed={markdownView === "preview"}
                        className={cn(
                          "inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium transition-colors",
                          markdownView === "preview"
                            ? "bg-[#1e1f2b] text-white"
                            : "text-zinc-400 hover:text-zinc-200",
                        )}
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                        <span>Preview</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMarkdownView("code")}
                        aria-pressed={markdownView === "code"}
                        className={cn(
                          "inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium transition-colors",
                          markdownView === "code"
                            ? "bg-[#1e1f2b] text-white"
                            : "text-zinc-400 hover:text-zinc-200",
                        )}
                      >
                        <Code2 className="size-3.5" aria-hidden="true" />
                        <span>Code</span>
                      </button>
                    </div>
                  )}

                  <Button
                    type="button"
                    size="sm"
                    onClick={handleCopyCode}
                    className="h-9 px-3.5 bg-[#4f46e5] hover:bg-[#4338ca] text-white gap-1.5 text-sm font-medium"
                  >
                    {copied ? (
                      <>
                        <Check className="size-3.5" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" aria-hidden="true" />
                        <span>Copy</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div
                className={cn(
                  "min-w-0 overflow-hidden",
                  isMarkdownFile && markdownView === "preview"
                    ? "flex-1 min-h-[400px] md:min-h-0"
                    : "flex-none h-[60dvh] min-h-[380px] w-full md:flex-1 md:h-auto md:min-h-0",
                )}
              >
                {isMarkdownFile && markdownView === "preview" ? (
                  <MarkdownPreview content={fileContent} />
                ) : (
                  <div className="h-full w-full min-w-0">
                    <Editor
                      height="100%"
                      language={
                        isMarkdownFile
                          ? "markdown"
                          : getMonacoLanguage(fileLanguage)
                      }
                      value={fileContent}
                      beforeMount={handleEditorBeforeMount}
                      theme="snipsnip-dark"
                      options={{
                        readOnly: true,
                        domReadOnly: true,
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
                        renderLineHighlight: "none",
                        scrollbar: {
                          alwaysConsumeMouseWheel: false,
                        },
                      }}
                    />
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-3">
              <div className="p-3 rounded-xl bg-indigo-500/12 border border-indigo-400/20 text-indigo-400">
                <FileCode className="size-7" aria-hidden="true" />
              </div>
              <p className="text-sm text-zinc-400">
                This snippet doesn&apos;t have any files yet.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
