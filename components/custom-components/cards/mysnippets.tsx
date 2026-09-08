"use client";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Code2,
  Plus,
  Folder,
  Clock,
  Loader2,
} from "lucide-react";
import Cookies from "js-cookie";
import { useState } from "react";
import { API_URL } from "@/lib/api";
import Link from "next/link";
import { DeleteAlertDialog } from "../modal/alertDeleteSnippet";
import { DialogAddSnippet } from "../modal/addSnippets";
import useSWR from "swr";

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

// Fungsi pembantu sederhana untuk format waktu relatif (wajar & simpel)
function formatRelativeTime(dateString: string) {
  const diff = Date.now() - new Date(dateString).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
}

const fetcher = async ([url, framework, language]: [string, string, string]) => {
  const query = new URLSearchParams();
  if (framework) query.append("framework", framework);
  if (language) query.append("language", language);

  const response = await fetch(`${url}?${query.toString()}`, {
    headers: {
      Authorization: `Bearer ${Cookies.get("token")}`,
    },
  });
  const result = await response.json();
  return result.data;
};

export function SnippetGrid() {
  const [framework, setFramework] = useState<string>("");
  const [language, setLanguage] = useState<string>("");


  // URL ini berperan sebagai "KEY" unik untuk cache SWR
  const { data: snippets, isLoading } = useSWR<SnippetItem[]>(
  [`${API_URL}/api/snippets`, framework, language], // <--- Ini Array Key-nya!
  fetcher
);

  // Jika sedang loading atau data belum siap
  if (isLoading || !snippets) {
    return (
      <div className="p-5 flex items-center gap-2 text-white">
        <Loader2 className="animate-spin" />
        Loading Snippets...
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full text-zinc-200">
      {/* --- SECTION HEAD & FILTERS --- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-4">
        {/* Bar Filter Sederhana */}
        <div className="flex items-center gap-3">
          <select
            value={framework}
            onChange={(e) => setFramework(e.target.value)}
            className="bg-[#121316] text-sm text-zinc-300 border border-zinc-800 rounded-lg px-3 py-2 outline-none focus:border-indigo-500">
            <option value="">All Frameworks</option>
            {/* Sesuaikan value dengan teks database asli */}
            <option value="React Native">React Native</option>
            <option value="Express.js">Express.js</option>
          </select>

          {/* 2. Ikat select Language ke state */}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-[#121316] text-sm text-zinc-300 border border-zinc-800 rounded-lg px-3 py-2 outline-none focus:border-indigo-500">
            <option value="">All Languages</option>
            {/* Sesuaikan value dengan teks database asli */}
            <option value="Typescript">Typescript</option>
            <option value="Javascript">Javascript</option>
          </select>
        </div>
      </div>

      {/* --- KONDISI KOSONG (EMPTY STATE) --- */}
      {snippets.length === 0 ? (
        <div className="flex items-center justify-center min-h-[350px] border border-dashed border-zinc-800 rounded-xl bg-[#0b0c0e]">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Code2 className="h-10 w-10 text-zinc-500" />
              </EmptyMedia>
              <EmptyTitle className="text-white mt-4">
                No snippets available
              </EmptyTitle>
              <EmptyDescription className="text-zinc-400">
                You haven&apos;t created any snippets yet. Get started by
                writing one.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="mt-6">
              <DialogAddSnippet>
                <Button className="bg-[#6366f1] hover:bg-[#4f46e5] text-white gap-2 cursor-pointer">
                  <Plus className="h-4 w-4" /> Add your first snippet
                </Button>
              </DialogAddSnippet>
            </EmptyContent>
          </Empty>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {snippets.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between p-5 bg-[#121316] border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all duration-200 group relative">
              {/* Bagian Atas Card */}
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
                  <DeleteAlertDialog snipId={item.id}></DeleteAlertDialog>
                </div>

                <Link href={`/snippets/${item.id}`}>
                  <p className="text-sm text-zinc-400 line-clamp-2 min-h-[40px] mb-5">
                    {item.description}
                  </p>
                </Link>
              </div>

              {/* Bagian Tengah & Bawah Card */}
              <Link href={`/snippets/${item.id}`} className="space-y-4">
                {/* Badges/Tags */}
                <div className="flex flex-wrap gap-2">
                  <span className="text-[11px] font-bold tracking-wide uppercase px-2.5 py-1 bg-indigo-500/10 text-indigo-400 rounded-md">
                    {item.framework}
                  </span>
                  <span className="text-[11px] font-bold tracking-wide uppercase px-2.5 py-1 bg-zinc-800 text-zinc-400 rounded-md">
                    {item.language}
                  </span>
                </div>

                {/* Metadata Footer Card */}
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
      )}
    </div>
  );
}
