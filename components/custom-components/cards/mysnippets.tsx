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
import { Code2, Plus, Folder, Clock, Link2, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

// Dummy data dari backend yang Anda berikan
const backendResponse = {
  code: 200,
  success: true,
  message: "Snippets berhasil diambil",
  data: [
    {
      id: "11cf9c80-1c4f-44fe-9b5f-97a3caa97c47",
      created_at: "2026-06-20T12:45:52.651Z",
      updated_at: "2026-06-20T12:45:52.651Z",
      owner: 1,
      title: "Mobile Video Show",
      description: "Code Video buat react native expo",
      framework: "React Native",
      language: "Typescript",
      _count: { snippets_files: 0 },
    },
    {
      id: "7c46a059-41be-4a92-b954-83b1fa486e7a",
      created_at: "2026-06-20T11:56:03.730Z",
      updated_at: "2026-06-20T12:34:49.545Z",
      owner: 1,
      title: "Express Auth JWT",
      description:
        "Autentikasi Code buat Express js dengan JsonWebToken buat validasi",
      framework: "Express.js",
      language: "Javascript",
      _count: { snippets_files: 2 },
    },
  ],
};

// Fungsi pembantu sederhana untuk format waktu relatif (wajar & simpel)
function formatRelativeTime(dateString: string) {
  const diff = Date.now() - new Date(dateString).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
}

export function SnippetGrid() {
  const snippets = backendResponse.data || [];

  return (
    <div className="space-y-6 w-full text-zinc-200">
      {/* --- SECTION HEAD & FILTERS --- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-4">
       
        {/* Bar Filter Sederhana */}
        <div className="flex items-center gap-3">
          <select className="bg-[#121316] text-sm text-zinc-300 border border-zinc-800 rounded-lg px-3 py-2 outline-none focus:border-indigo-500">
            <option value="">All Frameworks</option>
            <option value="react-native">React Native</option>
            <option value="express">Express.js</option>
          </select>

          <select className="bg-[#121316] text-sm text-zinc-300 border border-zinc-800 rounded-lg px-3 py-2 outline-none focus:border-indigo-500">
            <option value="">All Languages</option>
            <option value="typescript">Typescript</option>
            <option value="javascript">Javascript</option>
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
              <Button className="bg-[#6366f1] hover:bg-[#4f46e5] text-white gap-2">
                <Plus className="h-4 w-4" /> Add your first snippet
              </Button>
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
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-zinc-900 rounded-lg text-indigo-400">
                      <Code2 className="h-5 w-5" />
                    </div>
                    <h3 className="font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
                      {item.title}
                    </h3>
                  </div>
                  <button className="text-zinc-500 hover:text-white transition-colors">
                    <Link2 className="h-4 w-4" />
                  </button>
                </div>

                <p className="text-sm text-zinc-400 line-clamp-2 min-h-[40px] mb-5">
                  {item.description}
                </p>
              </div>

              {/* Bagian Tengah & Bawah Card */}
              <div className="space-y-4">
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
              </div>
            </div>
          ))}

         
        </div>
      )}
    </div>
  );
}
