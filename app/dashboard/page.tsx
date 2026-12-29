"use client";

import { Sidebar } from "@/components/custom-components/navigation/sidebar";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { DialogAddSnippet } from "@/components/custom-components/modal/addSnippets";
import { DeleteAlertDialog } from "@/components/custom-components/modal/alertDeleteSnippet";
import { PinSnippetButton } from "@/components/custom-components/cards/pin-snippet-button";
import { API_URL } from "@/lib/api";
import { cn } from "@/lib/utils";
import Cookies from "js-cookie";
import useSWR from "swr";
import Link from "next/link";
import {
  AlertCircle,
  Code2,
  Clock,
  Folder,
  Pin,
  Plus,
  RefreshCw,
} from "lucide-react";
import { useMemo } from "react";

interface SnippetItem {
  id: string;
  created_at: string;
  updated_at: string | null;
  owner: number;
  title: string;
  description: string;
  framework: string;
  language: string;
  is_pinned?: boolean;
  _count: {
    snippets_files: number;
  };
}

interface UserData {
  id: number;
  username: string;
  email: string;
  bio: string | null;
}

class FetchError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const fetcher = async (url: string) => {
  const token = Cookies.get("token");
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new FetchError(
      result.message || "Failed to load data from server.",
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

export default function DashboardPage() {
  const { data: user } = useSWR<UserData>(
    `${API_URL}/api/auth/get-me`,
    fetcher,
  );

  const {
    data: snippets,
    error,
    isLoading,
    mutate,
  } = useSWR<SnippetItem[]>(`${API_URL}/api/snippets`, fetcher);

  const summary = useMemo(() => {
    if (!snippets) {
      return {
        totalSnippets: 0,
        totalFiles: 0,
        uniqueFrameworks: 0,
        uniqueLanguages: 0,
        frameworkCounts: [] as Array<{ name: string; count: number }>,
        languageCounts: [] as Array<{ name: string; count: number }>,
      };
    }

    const totalFiles = snippets.reduce(
      (sum, s) => sum + s._count.snippets_files,
      0,
    );
    const fwMap = new Map<string, number>();
    const langMap = new Map<string, number>();

    for (const s of snippets) {
      fwMap.set(s.framework, (fwMap.get(s.framework) || 0) + 1);
      langMap.set(s.language, (langMap.get(s.language) || 0) + 1);
    }

    const frameworkCounts = Array.from(fwMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const languageCounts = Array.from(langMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    return {
      totalSnippets: snippets.length,
      totalFiles,
      uniqueFrameworks: fwMap.size,
      uniqueLanguages: langMap.size,
      frameworkCounts,
      languageCounts,
    };
  }, [snippets]);

  const pinnedSnippets = useMemo(() => {
    if (!snippets) return [];
    return snippets
      .filter((s) => Boolean(s.is_pinned))
      .sort((a, b) => {
        const aTime = new Date(a.updated_at || a.created_at).getTime();
        const bTime = new Date(b.updated_at || b.created_at).getTime();
        return bTime - aTime;
      });
  }, [snippets]);

  const recentSnippets = useMemo(() => {
    if (!snippets) return [];
    return [...snippets]
      .sort((a, b) => {
        const aTime = new Date(a.updated_at || a.created_at).getTime();
        const bTime = new Date(b.updated_at || b.created_at).getTime();
        return bTime - aTime;
      })
      .slice(0, 4);
  }, [snippets]);

  const renderSnippetCard = (item: SnippetItem) => (
    <article
      key={item.id}
      className={cn(
        "surface-panel-interactive rounded-xl p-5 flex flex-col justify-between gap-4 group",
        item.is_pinned && "border-indigo-500/30 bg-[#14151c]",
      )}
    >
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/snippets/${item.id}`}
            className="flex items-center gap-2.5 min-w-0 flex-1"
          >
            <div className="p-2 rounded-lg bg-indigo-500/12 border border-indigo-400/20 text-indigo-400 shrink-0">
              <Code2 className="size-4" aria-hidden="true" />
            </div>
            <h3 className="font-semibold text-[15px] text-white group-hover:text-indigo-300 transition-colors truncate">
              {item.title}
            </h3>
          </Link>
          <div className="flex items-center gap-0.5 shrink-0">
            <PinSnippetButton
              snipId={item.id}
              snipTitle={item.title}
              isPinned={Boolean(item.is_pinned)}
            />
            <DeleteAlertDialog
              snipId={item.id}
              snipTitle={item.title}
            />
          </div>
        </div>

        <Link href={`/snippets/${item.id}`} className="block">
          <p className="text-sm text-zinc-400 line-clamp-2 min-h-[40px] leading-relaxed">
            {item.description}
          </p>
        </Link>
      </div>

      <Link
        href={`/snippets/${item.id}`}
        className="space-y-3.5 block"
      >
        <div className="flex flex-wrap gap-1.5">
          <span className="text-xs font-medium px-2 py-0.5 bg-indigo-500/15 text-indigo-300 border border-indigo-400/20 rounded-md">
            {item.framework}
          </span>
          <span className="text-xs font-medium px-2 py-0.5 bg-white/[0.05] text-zinc-300 border border-white/[0.08] rounded-md">
            {item.language}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-zinc-400 border-t border-white/[0.06] pt-3">
          <span className="inline-flex items-center gap-1.5">
            <Folder className="size-3.5" aria-hidden="true" />
            {item._count.snippets_files}{" "}
            {item._count.snippets_files === 1 ? "file" : "files"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden="true" />
            {formatRelativeTime(item.updated_at || item.created_at)}
          </span>
        </div>
      </Link>
    </article>
  );

  return (
    <div className="bg-[#0b0c0e] min-h-screen flex flex-col md:flex-row w-full text-zinc-100 overflow-x-clip">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky frosted top bar */}
        <header className="surface-glass-bar sticky top-16 md:top-0 z-30">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white truncate">
                {user ? `Welcome back, ${user.username}` : "Dashboard"}
              </h1>
              <p className="text-sm text-zinc-400 mt-0.5">
                Overview of your snippets, files, and stacks.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <Button
                asChild
                variant="outline"
                className="h-10 border-white/[0.1] bg-white/[0.03] text-zinc-200 hover:text-white hover:bg-white/[0.08]"
              >
                <Link href="/snippets">View library</Link>
              </Button>
              <DialogAddSnippet />
            </div>
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-6xl px-5 sm:px-8 py-7 sm:py-9 space-y-8">
          {isLoading ? (
            <div className="space-y-8" role="status" aria-live="polite">
              <span className="sr-only">Loading dashboard</span>
              <div className="surface-panel rounded-2xl h-24 animate-pulse" />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="surface-panel rounded-xl h-44 animate-pulse"
                    />
                  ))}
                </div>
                <div className="lg:col-span-4 surface-panel rounded-2xl h-60 animate-pulse" />
              </div>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="surface-panel rounded-2xl p-8 text-center space-y-4 max-w-lg mx-auto"
            >
              <div className="inline-flex p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300">
                <AlertCircle className="size-6" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-semibold text-white">
                  Could not load dashboard
                </h2>
                <p className="text-sm text-zinc-400">
                  {error instanceof FetchError && error.status === 401
                    ? "Your session expired. Sign in again to access your snippets."
                    : error.message || "Check that the backend API is running and try again."}
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-1">
                {error instanceof FetchError && error.status === 401 ? (
                  <Button
                    asChild
                    className="h-10 bg-[#4f46e5] hover:bg-[#4338ca] text-white"
                  >
                    <Link href="/login">Sign in</Link>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={() => mutate()}
                    className="h-10 bg-[#4f46e5] hover:bg-[#4338ca] text-white gap-2"
                  >
                    <RefreshCw className="size-4" aria-hidden="true" />
                    Try again
                  </Button>
                )}
              </div>
            </div>
          ) : !snippets || snippets.length === 0 ? (
            <div className="surface-panel rounded-2xl border-dashed border-white/[0.12] min-h-[380px] flex items-center justify-center">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia
                    variant="icon"
                    className="size-12 rounded-xl bg-indigo-500/15 border border-indigo-400/25 text-indigo-400"
                  >
                    <Code2 className="size-6" aria-hidden="true" />
                  </EmptyMedia>
                  <EmptyTitle className="text-white mt-3 text-xl font-semibold">
                    No snippets yet
                  </EmptyTitle>
                  <EmptyDescription className="text-zinc-400">
                    Create your first snippet to store code files and organize
                    them by framework and language.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent className="mt-4">
                  <DialogAddSnippet>
                    <Button
                      type="button"
                      className="h-11 px-5 bg-[#4f46e5] hover:bg-[#4338ca] text-white gap-2"
                    >
                      <Plus className="size-4" aria-hidden="true" />
                      Create your first snippet
                    </Button>
                  </DialogAddSnippet>
                </EmptyContent>
              </Empty>
            </div>
          ) : (
            <>
              {/* Unified summary metrics strip */}
              <section
                aria-label="Workspace summary"
                className="surface-panel rounded-2xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.07]"
              >
                <div className="p-5 sm:px-6 border-r border-white/[0.07] lg:border-r-0">
                  <p className="text-xs font-medium text-zinc-400">Snippets</p>
                  <p className="text-2xl sm:text-3xl font-semibold text-white mt-1.5 tabular-nums">
                    {summary.totalSnippets}
                  </p>
                </div>
                <div className="p-5 sm:px-6">
                  <p className="text-xs font-medium text-zinc-400">Total files</p>
                  <p className="text-2xl sm:text-3xl font-semibold text-white mt-1.5 tabular-nums">
                    {summary.totalFiles}
                  </p>
                </div>
                <div className="p-5 sm:px-6 border-r border-white/[0.07] lg:border-r-0">
                  <p className="text-xs font-medium text-zinc-400">Frameworks</p>
                  <p className="text-2xl sm:text-3xl font-semibold text-white mt-1.5 tabular-nums">
                    {summary.uniqueFrameworks}
                  </p>
                </div>
                <div className="p-5 sm:px-6">
                  <p className="text-xs font-medium text-zinc-400">Languages</p>
                  <p className="text-2xl sm:text-3xl font-semibold text-white mt-1.5 tabular-nums">
                    {summary.uniqueLanguages}
                  </p>
                </div>
              </section>

              {/* Main 2-column content */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
                {/* Pinned & Recent snippets */}
                <div className="lg:col-span-8 space-y-7">
                  {pinnedSnippets.length > 0 && (
                    <section className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h2 className="text-base font-semibold text-white inline-flex items-center gap-2">
                          <Pin
                            className="size-4 text-indigo-400 fill-indigo-400"
                            aria-hidden="true"
                          />
                          Pinned snippets
                        </h2>
                        <span className="text-xs text-zinc-400 tabular-nums">
                          {pinnedSnippets.length} pinned
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {pinnedSnippets.map(renderSnippetCard)}
                      </div>
                    </section>
                  )}

                  <section className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-semibold text-white">
                        Recent snippets
                      </h2>
                      <Link
                        href="/snippets"
                        className="text-sm font-medium text-indigo-300 hover:text-indigo-200 transition-colors"
                      >
                        See all ({summary.totalSnippets})
                      </Link>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {recentSnippets.map(renderSnippetCard)}
                    </div>
                  </section>
                </div>

                {/* Real stack breakdown */}
                <aside className="lg:col-span-4 space-y-4">
                  <h2 className="text-base font-semibold text-white">
                    By framework & language
                  </h2>

                  <div className="surface-panel rounded-2xl p-5 space-y-6">
                    <div className="space-y-3">
                      <p className="text-xs font-medium text-zinc-400">
                        Frameworks
                      </p>
                      <div className="space-y-2.5">
                        {summary.frameworkCounts.map((fw) => {
                          const pct = Math.round(
                            (fw.count / summary.totalSnippets) * 100,
                          );
                          return (
                            <Link
                              key={fw.name}
                              href={`/snippets?framework=${encodeURIComponent(fw.name)}`}
                              className="block group space-y-1.5 rounded-lg p-1.5 -mx-1.5 hover:bg-white/[0.04] transition-colors"
                            >
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-zinc-200 group-hover:text-white font-medium truncate">
                                  {fw.name}
                                </span>
                                <span className="text-xs text-zinc-400 tabular-nums shrink-0 ml-2">
                                  {fw.count}
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#6366f1]"
                                  style={{ width: `${Math.max(pct, 8)}%` }}
                                />
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>

                    <div className="border-t border-white/[0.07] pt-5 space-y-3">
                      <p className="text-xs font-medium text-zinc-400">
                        Languages
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {summary.languageCounts.map((lang) => (
                          <Link
                            key={lang.name}
                            href={`/snippets?language=${encodeURIComponent(lang.name)}`}
                            className="inline-flex items-center gap-2 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-zinc-200 transition-colors"
                          >
                            <span>{lang.name}</span>
                            <span className="text-zinc-400 tabular-nums">
                              {lang.count}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </aside>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
