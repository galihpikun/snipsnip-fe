import { Suspense } from "react";
import { SnippetGrid } from "@/components/custom-components/cards/mysnippets";
import { Sidebar } from "@/components/custom-components/navigation/sidebar";

export default function SnippetsPage() {
  return (
    <div className="bg-[#0b0c0e] min-h-screen flex flex-col md:flex-row w-full text-zinc-100 overflow-x-clip">
      <Sidebar />
      <Suspense
        fallback={
          <div className="flex-1 p-8">
            <div className="surface-panel rounded-2xl h-20 animate-pulse mb-6" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="surface-panel rounded-xl h-48 animate-pulse"
                />
              ))}
            </div>
          </div>
        }
      >
        <SnippetGrid />
      </Suspense>
    </div>
  );
}
