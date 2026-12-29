"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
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
  Clock,
  Code2,
  Folder,
  Pin,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import Cookies from "js-cookie";
import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { API_URL } from "@/lib/api";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { DeleteAlertDialog } from "../modal/alertDeleteSnippet";
import { DialogAddSnippet } from "../modal/addSnippets";
import { PinSnippetButton } from "./pin-snippet-button";
import useSWR from "swr";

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

class FetchError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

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

const fetcher = async (url: string) => {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${Cookies.get("token")}`,
    },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new FetchError(
      result.message || "Failed to load snippets.",
      response.status,
    );
  }
  return result.data;
};

type SortOption = "updated" | "newest" | "title" | "files";

const SNIPPETS_PER_PAGE = 6;

function getPageItems(
  current: number,
  total: number,
): Array<number | "ellipsis-start" | "ellipsis-end"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 3) {
    return [1, 2, 3, 4, "ellipsis-end", total];
  }
  if (current >= total - 2) {
    return [1, "ellipsis-start", total - 3, total - 2, total - 1, total];
  }
  return [
    1,
    "ellipsis-start",
    current - 1,
    current,
    current + 1,
    "ellipsis-end",
    total,
  ];
}

export function SnippetGrid() {
  const searchParams = useSearchParams();
  const allSnippetsRef = useRef<HTMLElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [framework, setFramework] = useState<string>(
    searchParams.get("framework") || "all",
  );
  const [language, setLanguage] = useState<string>(
    searchParams.get("language") || "all",
  );
  const [sortBy, setSortBy] = useState<SortOption>("updated");
  const [currentPage, setCurrentPage] = useState(1);

  const {
    data: snippets,
    error,
    isLoading,
    mutate,
  } = useSWR<SnippetItem[]>(`${API_URL}/api/snippets`, fetcher);

  const availableFrameworks = useMemo(() => {
    if (!snippets) return [];
    return Array.from(new Set(snippets.map((snippet) => snippet.framework))).sort();
  }, [snippets]);

  const availableLanguages = useMemo(() => {
    if (!snippets) return [];
    return Array.from(new Set(snippets.map((snippet) => snippet.language))).sort();
  }, [snippets]);

  const filteredSnippets = useMemo(() => {
    if (!snippets) return [];
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return snippets
      .filter((snippet) => {
        if (framework !== "all" && snippet.framework !== framework) return false;
        if (language !== "all" && snippet.language !== language) return false;
        if (!normalizedQuery) return true;
        return (
          snippet.title.toLowerCase().includes(normalizedQuery) ||
          snippet.description.toLowerCase().includes(normalizedQuery) ||
          snippet.framework.toLowerCase().includes(normalizedQuery) ||
          snippet.language.toLowerCase().includes(normalizedQuery)
        );
      })
      .sort((first, second) => {
        const pinDifference =
          Number(Boolean(second.is_pinned)) - Number(Boolean(first.is_pinned));
        if (pinDifference !== 0) return pinDifference;
        if (sortBy === "title") {
          return first.title.localeCompare(second.title);
        }
        if (sortBy === "files") {
          return second._count.snippets_files - first._count.snippets_files;
        }
        if (sortBy === "newest") {
          return (
            new Date(second.created_at).getTime() -
            new Date(first.created_at).getTime()
          );
        }
        const firstTime = new Date(
          first.updated_at || first.created_at,
        ).getTime();
        const secondTime = new Date(
          second.updated_at || second.created_at,
        ).getTime();
        return secondTime - firstTime;
      });
  }, [snippets, searchQuery, framework, language, sortBy]);

  const pinnedSnippets = useMemo(
    () => filteredSnippets.filter((item) => Boolean(item.is_pinned)),
    [filteredSnippets],
  );

  const otherSnippets = useMemo(
    () => filteredSnippets.filter((item) => !item.is_pinned),
    [filteredSnippets],
  );

  const totalPages = Math.max(
    1,
    Math.ceil(otherSnippets.length / SNIPPETS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const pageStartIndex = (safePage - 1) * SNIPPETS_PER_PAGE;
  const paginatedSnippets = otherSnippets.slice(
    pageStartIndex,
    pageStartIndex + SNIPPETS_PER_PAGE,
  );
  const pageItems = getPageItems(safePage, totalPages);

  function goToPage(page: number) {
    const next = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(next);
    allSnippetsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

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
            <h2 className="font-semibold text-[15px] text-white group-hover:text-indigo-300 transition-colors truncate">
              {item.title}
            </h2>
          </Link>
          <div className="flex items-center gap-0.5 shrink-0">
            <PinSnippetButton
              snippetId={item.id}
              snippetTitle={item.title}
              isPinned={Boolean(item.is_pinned)}
            />
            <DeleteAlertDialog
              snippetId={item.id}
              snippetTitle={item.title}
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
            Updated{" "}
            {formatRelativeTime(item.updated_at || item.created_at)}
          </span>
        </div>
      </Link>
    </article>
  );

  const hasActiveFilters =
    searchQuery.trim() !== "" || framework !== "all" || language !== "all";

  function clearFilters() {
    setSearchQuery("");
    setFramework("all");
    setLanguage("all");
    setCurrentPage(1);
  }

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <header className="surface-glass-bar sticky top-16 md:top-0 z-30">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
              My Snippets
            </h1>
            <p className="text-sm text-zinc-400 mt-0.5">
              {snippets
                ? hasActiveFilters
                  ? `Showing ${filteredSnippets.length} of ${snippets.length} snippets`
                  : `${snippets.length} ${snippets.length === 1 ? "snippet" : "snippets"} in your library`
                : "Search, filter, and manage your saved code blocks."}
            </p>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-400 pointer-events-none"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search snippets..."
                aria-label="Search snippets"
                className="h-10 pl-9 pr-9 bg-[#121316]/90 border-white/[0.1] text-zinc-100 placeholder:text-zinc-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/30 w-full"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setCurrentPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex size-7 items-center justify-center rounded-md text-zinc-400 hover:text-white hover:bg-white/[0.08]"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
            <DialogAddSnippet />
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-5 sm:px-8 py-7 sm:py-8 space-y-6">
        {!isLoading && !error && snippets && snippets.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Select
                value={framework}
                onValueChange={(value) => {
                  setFramework(value);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger
                  aria-label="Filter by framework"
                  className="h-10 min-w-[155px] bg-[#121316] border-white/[0.09] text-zinc-200"
                >
                  <SelectValue placeholder="All frameworks" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All frameworks</SelectItem>
                    {availableFrameworks.map((frameworkOption) => (
                      <SelectItem key={frameworkOption} value={frameworkOption}>
                        {frameworkOption}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>

              <Select
                value={language}
                onValueChange={(value) => {
                  setLanguage(value);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger
                  aria-label="Filter by language"
                  className="h-10 min-w-[150px] bg-[#121316] border-white/[0.09] text-zinc-200"
                >
                  <SelectValue placeholder="All languages" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All languages</SelectItem>
                    {availableLanguages.map((languageOption) => (
                      <SelectItem key={languageOption} value={languageOption}>
                        {languageOption}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-10 px-3 text-zinc-300 hover:text-white hover:bg-white/[0.06] gap-1.5"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Reset filters
                </Button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400 shrink-0">Sort by</span>
              <Select
                value={sortBy}
                onValueChange={(value) => {
                  setSortBy(value as SortOption);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger
                  aria-label="Sort snippets"
                  className="h-10 min-w-[155px] bg-[#121316] border-white/[0.09] text-zinc-200"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="updated">Recently updated</SelectItem>
                    <SelectItem value="newest">Newest created</SelectItem>
                    <SelectItem value="title">Title (A-Z)</SelectItem>
                    <SelectItem value="files">Most files</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {isLoading ? (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            role="status"
            aria-live="polite"
          >
            <span className="sr-only">Loading snippets</span>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="surface-panel rounded-xl h-48 animate-pulse"
              />
            ))}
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
                Could not load snippets
              </h2>
              <p className="text-sm text-zinc-400">
                {error instanceof FetchError && error.status === 401
                  ? "Your session expired. Sign in again to view your library."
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
          <div className="surface-panel rounded-2xl border-dashed border-white/[0.12] min-h-[360px] flex items-center justify-center">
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
                  Create your first snippet to start building your personal code
                  library.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent className="mt-4">
                <DialogAddSnippet>
                  <Button
                    type="button"
                    className="h-11 px-5 bg-[#4f46e5] hover:bg-[#4338ca] text-white gap-2"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    Add your first snippet
                  </Button>
                </DialogAddSnippet>
              </EmptyContent>
            </Empty>
          </div>
        ) : filteredSnippets.length === 0 ? (
          <div className="surface-panel rounded-2xl border-dashed border-white/[0.12] min-h-[300px] flex items-center justify-center">
            <Empty>
              <EmptyHeader>
                <EmptyMedia
                  variant="icon"
                  className="size-11 rounded-xl bg-white/[0.05] border border-white/[0.08] text-zinc-300"
                >
                  <Search className="size-5" aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle className="text-white mt-3 text-lg font-semibold">
                  No matching snippets
                </EmptyTitle>
                <EmptyDescription className="text-zinc-400">
                  Nothing matched your current search or filters. Clear them to
                  see all {snippets.length} snippets.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent className="mt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearFilters}
                  className="h-10 border-white/[0.12] bg-white/[0.03] text-zinc-100 hover:bg-white/[0.08]"
                >
                  Reset filters
                </Button>
              </EmptyContent>
            </Empty>
          </div>
        ) : (
          <div className="space-y-8">
            {pinnedSnippets.length > 0 && (
              <section aria-label="Pinned snippets" className="space-y-3.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Pin
                    className="size-4 text-indigo-400 fill-indigo-400"
                    aria-hidden="true"
                  />
                  <h2>Pinned</h2>
                  <span className="text-xs font-normal text-zinc-400 tabular-nums">
                    ({pinnedSnippets.length})
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pinnedSnippets.map(renderSnippetCard)}
                </div>
              </section>
            )}

            {otherSnippets.length > 0 && (
              <section
                ref={allSnippetsRef}
                aria-label={pinnedSnippets.length > 0 ? "All snippets" : "Snippets"}
                className="space-y-4 scroll-mt-28"
              >
                {(pinnedSnippets.length > 0 || totalPages > 1) && (
                  <div className="flex items-center justify-between gap-3">
                    {pinnedSnippets.length > 0 ? (
                      <h2 className="text-sm font-semibold text-zinc-300">
                        All snippets
                        <span className="ml-2 text-xs font-normal text-zinc-400 tabular-nums">
                          ({otherSnippets.length})
                        </span>
                      </h2>
                    ) : (
                      <div />
                    )}
                    {totalPages > 1 && (
                      <p className="text-xs text-zinc-400 tabular-nums">
                        Showing {pageStartIndex + 1}–
                        {Math.min(
                          pageStartIndex + SNIPPETS_PER_PAGE,
                          otherSnippets.length,
                        )}{" "}
                        of {otherSnippets.length}
                      </p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {paginatedSnippets.map(renderSnippetCard)}
                </div>

                {totalPages > 1 && (
                  <Pagination className="pt-2">
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          aria-disabled={safePage === 1}
                          tabIndex={safePage === 1 ? -1 : undefined}
                          className={cn(
                            "text-zinc-300 hover:text-white hover:bg-white/[0.06]",
                            safePage === 1 && "pointer-events-none opacity-40",
                          )}
                          onClick={(e) => {
                            e.preventDefault();
                            if (safePage > 1) goToPage(safePage - 1);
                          }}
                        />
                      </PaginationItem>

                      {pageItems.map((item) => (
                        <PaginationItem key={item}>
                          {typeof item === "number" ? (
                            <PaginationLink
                              href="#"
                              isActive={item === safePage}
                              className={cn(
                                item === safePage
                                  ? "border-indigo-400/40 bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/25 hover:text-white"
                                  : "text-zinc-300 hover:text-white hover:bg-white/[0.06]",
                              )}
                              onClick={(e) => {
                                e.preventDefault();
                                goToPage(item);
                              }}
                            >
                              {item}
                            </PaginationLink>
                          ) : (
                            <PaginationEllipsis className="text-zinc-500" />
                          )}
                        </PaginationItem>
                      ))}

                      <PaginationItem>
                        <PaginationNext
                          href="#"
                          aria-disabled={safePage === totalPages}
                          tabIndex={safePage === totalPages ? -1 : undefined}
                          className={cn(
                            "text-zinc-300 hover:text-white hover:bg-white/[0.06]",
                            safePage === totalPages &&
                              "pointer-events-none opacity-40",
                          )}
                          onClick={(e) => {
                            e.preventDefault();
                            if (safePage < totalPages) goToPage(safePage + 1);
                          }}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                )}
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
