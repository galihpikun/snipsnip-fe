"use client";

import { use, useState, useCallback } from "react";
import { Sidebar } from "@/components/custom-components/navigation/sidebar";
import { API_URL } from "@/lib/api";
import Cookies from "js-cookie";
import useSWR from "swr";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Code2,
  FileCode,
  Folder,
  Loader2,
  Save,
  Clock,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { EditSnippetDialog } from "@/components/custom-components/modal/editSnippet";
import { AddSnippetFileDialog } from "@/components/custom-components/modal/addSnippetFile";
import { DeleteFileAlertDialog } from "@/components/custom-components/modal/alertDeleteFile";
import { DeleteAlertDialog } from "@/components/custom-components/modal/alertDeleteSnippet";
import dynamic from "next/dynamic";

const Editor = dynamic(() => import("@monaco-editor/react").then((m) => m.default), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full text-zinc-500">
      <Loader2 className="animate-spin mr-2 h-5 w-5" />
      Loading editor...
    </div>
  ),
});

interface SnippetFile {
  id: string;
  created_at: string;
  updated_at: string;
  snippet_id: string;
  filename: string;
  language: string | null;
  content: string | null;
}

interface SnippetDetail {
  id: string;
  created_at: string;
  updated_at: string;
  owner: number;
  title: string;
  description: string;
  framework: string;
  language: string;
  snippets_files: SnippetFile[];
  users: {
    username: string;
    email: string;
  };
}

const fetcher = async (url: string) => {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${Cookies.get("token")}`,
    },
  });
  const result = await response.json();
  return result.data;
};

function formatRelativeTime(dateString: string) {
  const diff = Date.now() - new Date(dateString).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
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
  };
  return map[lang.toLowerCase()] || "plaintext";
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
  } = useSWR<SnippetDetail>(`${API_URL}/api/snippets/${id}`, fetcher);

  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [editorContent, setEditorContent] = useState<string>("");
  const [editingFilename, setEditingFilename] = useState<string>("");
  const [editingLanguage, setEditingLanguage] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const selectedFile = snippet?.snippets_files.find(
    (f) => f.id === selectedFileId,
  );

  const handleSelectFile = useCallback(
    (file: SnippetFile) => {
      if (hasUnsavedChanges) {
        const confirm = window.confirm(
          "You have unsaved changes. Switch file anyway?",
        );
        if (!confirm) return;
      }
      setSelectedFileId(file.id);
      setEditorContent(file.content || "");
      setEditingFilename(file.filename);
      setEditingLanguage(file.language || "");
      setHasUnsavedChanges(false);
    },
    [hasUnsavedChanges],
  );

  const handleEditorChange = useCallback((value: string | undefined) => {
    setEditorContent(value || "");
    setHasUnsavedChanges(true);
  }, []);

  const handleSaveFile = useCallback(async () => {
    if (!selectedFile) return;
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
            filename: editingFilename,
            language: editingLanguage || undefined,
            content: editorContent,
          }),
        },
      );

      if (response.ok) {
        toast.success("File saved!");
        setHasUnsavedChanges(false);
        mutate();
      } else {
        toast.error("Failed to save file");
      }
    } catch {
      toast.error("Failed to save file, please try again!");
    } finally {
      setIsSaving(false);
    }
  }, [selectedFile, editingFilename, editingLanguage, editorContent, mutate]);

  const handleFileDeleted = useCallback(() => {
    if (selectedFileId === selectedFile?.id) {
      setSelectedFileId(null);
      setEditorContent("");
      setEditingFilename("");
      setEditingLanguage("");
      setHasUnsavedChanges(false);
    }
    mutate();
  }, [selectedFileId, selectedFile, mutate]);

  if (isLoading || !snippet) {
    return (
      <div className="bg-[#0b0c0e] min-h-screen flex flex-col md:flex-row w-full text-zinc-100">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="flex items-center gap-2 text-white">
            <Loader2 className="animate-spin" />
            Loading snippet...
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#0b0c0e] min-h-screen flex flex-col md:flex-row w-full text-zinc-100">
        <Sidebar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-red-400">Failed to load snippet.</div>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-[#0b0c0e] min-h-screen flex flex-col md:flex-row w-full text-zinc-100">
      <Sidebar />

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 md:px-10 md:py-6 border-b border-zinc-900">
          <div className="flex items-center gap-4">
            <Link
              href="/snippets"
              className="text-zinc-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </Link>
            <div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-zinc-900 rounded-lg text-indigo-400">
                  <Code2 className="h-5 w-5" />
                </div>
                <h1 className="text-xl font-bold tracking-tight text-white">
                  {snippet.title}
                </h1>
              </div>
              <p className="text-sm text-zinc-400 mt-1 ml-12">
                {snippet.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold tracking-wide uppercase px-2.5 py-1 bg-indigo-500/10 text-indigo-400 rounded-md">
              {snippet.framework}
            </span>
            <span className="text-[11px] font-bold tracking-wide uppercase px-2.5 py-1 bg-zinc-800 text-zinc-400 rounded-md">
              {snippet.language}
            </span>
            <span className="flex items-center gap-1.5 text-xs text-zinc-500 ml-2">
              <Clock className="h-3.5 w-3.5" />
              Updated {formatRelativeTime(snippet.updated_at)}
            </span>
            <EditSnippetDialog snippet={snippet} />
            <DeleteAlertDialog snipId={snippet.id} onDeleted={() => router.push("/snippets")} />
          </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* File Sidebar */}
          <aside className="w-full md:w-64 bg-[#121316] border-b md:border-b-0 md:border-r border-zinc-800 flex flex-col shrink-0">
            <div className="flex items-center justify-between p-4 border-b border-zinc-900">
              <span className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
                <Folder className="h-4 w-4 text-indigo-400" />
                Files ({snippet.snippets_files.length})
              </span>
              <AddSnippetFileDialog snippetId={snippet.id} />
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
              {snippet.snippets_files.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-zinc-500 text-sm">
                  <FileCode className="h-8 w-8 mb-2" />
                  <span>No files yet</span>
                </div>
              ) : (
                snippet.snippets_files.map((file) => (
                  <div
                    key={file.id}
                    className={cn(
                      "flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer group transition-all",
                      selectedFileId === file.id
                        ? "bg-[#1e1f24] text-white border-l-2 border-[#6366f1] rounded-l-none"
                        : "hover:bg-[#16171b] text-zinc-400 hover:text-zinc-200",
                    )}
                    onClick={() => handleSelectFile(file)}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCode
                        className={cn(
                          "h-4 w-4 shrink-0",
                          selectedFileId === file.id
                            ? "text-[#6366f1]"
                            : "text-zinc-500",
                        )}
                      />
                      <span className="text-sm truncate">{file.filename}</span>
                    </div>
                    <div
                      className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <DeleteFileAlertDialog
                        fileId={file.id}
                        filename={file.filename}
                        onDeleted={handleFileDeleted}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>

          {/* Editor Area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {selectedFile ? (
              <>
                {/* File Toolbar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 bg-[#121316] border-b border-zinc-800">
                  <div className="flex items-center gap-3 flex-1">
                    <Input
                      value={editingFilename}
                      onChange={(e) => {
                        setEditingFilename(e.target.value);
                        setHasUnsavedChanges(true);
                      }}
                      className="bg-[#0b0c0e] border-zinc-800 text-zinc-200 text-sm max-w-xs h-8"
                      placeholder="filename"
                    />
                    <Select
                      value={editingLanguage}
                      onValueChange={(value) => {
                        setEditingLanguage(value);
                        setHasUnsavedChanges(true);
                      }}
                    >
                      <SelectTrigger className="w-36 bg-[#0b0c0e] border-zinc-800 text-zinc-300 text-sm h-8">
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
                  </div>
                  <div className="flex items-center gap-2">
                    {hasUnsavedChanges && (
                      <span className="text-xs text-amber-400">Unsaved</span>
                    )}
                    <Button
                      onClick={handleSaveFile}
                      disabled={isSaving}
                      className="bg-[#6366f1] hover:bg-[#4f46e5] text-white gap-2 h-8 px-4 text-sm font-medium shadow-lg shadow-indigo-500/10"
                    >
                      {isSaving ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Save className="h-4 w-4" />
                      )}
                      Save
                    </Button>
                  </div>
                </div>

                {/* Monaco Editor */}
                <div className="flex-1 min-h-0">
                  <Editor
                    height="100%"
                    language={getMonacoLanguage(editingLanguage)}
                    value={editorContent}
                    onChange={handleEditorChange}
                    theme="vs-dark"
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      lineNumbers: "on",
                      scrollBeyondLastLine: false,
                      wordWrap: "on",
                      padding: { top: 16 },
                      automaticLayout: true,
                    }}
                  />
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center space-y-3">
                  <FileCode className="h-12 w-12 text-zinc-700 mx-auto" />
                  <p className="text-zinc-500 text-sm">
                    {snippet.snippets_files.length === 0
                      ? "Add a file to get started"
                      : "Select a file to view and edit"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
