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
import { API_URL } from "@/lib/api";
import Cookies from "js-cookie";
import useSWR from "swr";
import Link from "next/link";
import {
  Code2,
  Plus,
  Folder,
  Clock,
  Loader2,
  ArrowRight,
  FileCode,
  Layers,
} from "lucide-react";
import { useMemo } from "react";

interface SnippetItem {
  id: string;
  created_at: string;
  updated_at: string;
  owner: number;
  title: string;
  description: string;
  framework: string;
  language: string;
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

export default function DashboardPage() {
  const { data: user } = useSWR<UserData>(
    `${API_URL}/api/auth/get-me`,
    fetcher,
  );

  const { data: snippets, isLoading } = useSWR<SnippetItem[]>(
    `${API_URL}/api/snippets`,
    fetcher,
  );

  const stats = useMemo(() => {
    if (!snippets) return { totalSnippets: 0, totalFiles: 0, uniqueFrameworks: 0 };
    const totalFiles = snippets.reduce((sum, s) => sum + s._count.snippets_files, 0);
    const frameworks = new Set(snippets.map((s) => s.framework));
    return {
      totalSnippets: snippets.length,
      totalFiles,
      uniqueFrameworks: frameworks.size,
    };
  }, [snippets]);

  const recentSnippets = useMemo(() => {
    if (!snippets) return [];
    return snippets.slice(0, 3);
  }, [snippets]);

  return (
    <div className="bg-[#0b0c0e] min-h-screen flex flex-col md:flex-row w-full text-zinc-100">
      <Sidebar />

      <main className="flex-1 p-6 md:p-10 space-y-8 overflow-y-auto w-full">
        {/* Header */}
        <nav className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-900">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              {user ? `Welcome back, ${user.username}` : "Dashboard"}
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Your code snippet workspace overview.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/snippets">
              <Button
                variant="outline"
                className="border-zinc-800 text-zinc-300 hover:text-white hover:bg-[#16171b] cursor-pointer"
              >
                View All Snippets
              </Button>
            </Link>
            <DialogAddSnippet />
          </div>
        </nav>

        {isLoading || !snippets ? (
          <div className="p-5 flex items-center gap-2 text-white">
            <Loader2 className="animate-spin" />
            Loading dashboard...
          </div>
        ) : snippets.length === 0 ? (
          <div className="flex items-center justify-center min-h-[400px] border border-dashed border-zinc-800 rounded-xl bg-[#0b0c0e]">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Code2 className="h-10 w-10 text-zinc-500" />
                </EmptyMedia>
                <EmptyTitle className="text-white mt-4">
                  No snippets yet
                </EmptyTitle>
                <EmptyDescription className="text-zinc-400">
                  Create your first snippet to see your dashboard come to life.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent className="mt-6">
                <DialogAddSnippet>
                  <Button className="bg-[#6366f1] hover:bg-[#4f46e5] text-white gap-2 cursor-pointer">
                    <Plus className="h-4 w-4" /> Create your first snippet
                  </Button>
                </DialogAddSnippet>
              </EmptyContent>
            </Empty>
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-5 bg-[#121316] border border-zinc-800 rounded-xl">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-indigo-500/10 rounded-lg">
                    <Code2 className="h-5 w-5 text-indigo-400" />
                  </div>
                  <span className="text-sm font-medium text-zinc-400">Total Snippets</span>
                </div>
                <p className="text-3xl font-bold text-white">{stats.totalSnippets}</p>
              </div>

              <div className="p-5 bg-[#121316] border border-zinc-800 rounded-xl">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-emerald-500/10 rounded-lg">
                    <FileCode className="h-5 w-5 text-emerald-400" />
                  </div>
                  <span className="text-sm font-medium text-zinc-400">Total Files</span>
                </div>
                <p className="text-3xl font-bold text-white">{stats.totalFiles}</p>
              </div>

              <div className="p-5 bg-[#121316] border border-zinc-800 rounded-xl">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-amber-500/10 rounded-lg">
                    <Layers className="h-5 w-5 text-amber-400" />
                  </div>
                  <span className="text-sm font-medium text-zinc-400">Frameworks Used</span>
                </div>
                <p className="text-3xl font-bold text-white">{stats.uniqueFrameworks}</p>
              </div>
            </div>

            {/* Recent Snippets */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Recent Snippets</h2>
                <Link
                  href="/snippets"
                  className="flex items-center gap-1 text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  View all
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {recentSnippets.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between p-5 bg-[#121316] border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all duration-200 group relative"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <Link href={`/snippets/${item.id}`} className="flex items-center gap-3 min-w-0">
                          <div className="p-2 bg-zinc-900 rounded-lg text-indigo-400">
                            <Code2 className="h-5 w-5" />
                          </div>
                          <h3 className="font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
                            {item.title}
                          </h3>
                        </Link>
                        <DeleteAlertDialog snipId={item.id} />
                      </div>

                      <Link href={`/snippets/${item.id}`}>
                        <p className="text-sm text-zinc-400 line-clamp-2 min-h-[40px] mb-5">
                          {item.description}
                        </p>
                      </Link>
                    </div>

                    <Link href={`/snippets/${item.id}`} className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <span className="text-[11px] font-bold tracking-wide uppercase px-2.5 py-1 bg-indigo-500/10 text-indigo-400 rounded-md">
                          {item.framework}
                        </span>
                        <span className="text-[11px] font-bold tracking-wide uppercase px-2.5 py-1 bg-zinc-800 text-zinc-400 rounded-md">
                          {item.language}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs text-zinc-500 border-t border-zinc-900/60 pt-3">
                        <span className="flex items-center gap-1.5">
                          <Folder className="h-3.5 w-3.5" />
                          {item._count.snippets_files}{" "}
                          {item._count.snippets_files === 1 ? "file" : "files"}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          Updated {formatRelativeTime(item.updated_at)}
                        </span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
