import { SnippetGrid } from "@/components/custom-components/cards/mysnippets";
import { Sidebar } from "@/components/custom-components/navigation/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";

export default function SnippetsPage() {
  return (
    // Menggunakan min-h-screen agar background penuh, dan flex-col di mobile agar tidak bertabrakan dengan sidebar
    <div className="bg-[#0b0c0e] min-h-screen flex flex-col md:flex-row w-full text-zinc-100">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 space-y-8 overflow-y-auto w-full">
        {/* Top Navigation Bar */}
        <nav className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-900">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              My Snippets
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Manage and explore your shared code blocks.
            </p>
          </div>

          {/* Grouping Input & Button di sebelah kanan */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            {/* Input Search dengan Ikon */}
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <Input
                placeholder="Search snippets..."
                className="pl-9 bg-[#121316] border-zinc-800 text-zinc-200 placeholder:text-zinc-500 focus-visible:ring-indigo-500 w-full"
              />
            </div>

            {/* Button New Snippet (Lebar otomatis di desktop, penuh di mobile) */}
            <Button className="bg-[#6366f1] hover:bg-[#4f46e5] text-white flex items-center justify-center gap-2 px-4 py-5 rounded-lg font-medium shadow-lg shadow-indigo-500/10 shrink-0">
              <Plus className="h-4 w-4" />
              <span className="text-sm">New Snippet</span>
            </Button>
          </div>
        </nav>

        {/* Content Grid */}
        <div className="w-full">
          <SnippetGrid />
        </div>
      </main>
    </div>
  );
}
