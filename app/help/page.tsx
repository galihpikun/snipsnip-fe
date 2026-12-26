import Link from "next/link";
import { Sidebar } from "@/components/custom-components/navigation/sidebar";
import { Code2, ExternalLink, FileCode, Keyboard, Search } from "lucide-react";

const GITHUB_URL = "https://github.com/galihpikun/snipsnip-fe";

const shortcuts = [
  { keys: "Ctrl + S / Cmd + S", action: "Save the active file in the editor" },
  { keys: "Esc", action: "Close an open dialog or the mobile navigation menu" },
  { keys: "Tab / Shift + Tab", action: "Move focus across controls and file rows" },
];

export default function HelpPage() {
  return (
    <div className="bg-[#0b0c0e] min-h-screen flex flex-col md:flex-row w-full text-zinc-100 overflow-x-clip">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="surface-glass-bar sticky top-16 md:top-0 z-30">
          <div className="mx-auto max-w-4xl px-5 sm:px-8 py-4 sm:py-5">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
              Help
            </h1>
            <p className="text-sm text-zinc-400 mt-0.5">
              Shortcuts and quick notes for working in SnipSnip.
            </p>
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-4xl px-5 sm:px-8 py-7 sm:py-9 space-y-6">
          {/* Keyboard Shortcuts */}
          <section className="surface-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-indigo-500/12 border border-indigo-400/20 text-indigo-400">
                <Keyboard className="size-4" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-white">
                Keyboard shortcuts
              </h2>
            </div>

            <div className="divide-y divide-white/[0.06] border-t border-white/[0.07]">
              {shortcuts.map((item) => (
                <div
                  key={item.keys}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <span className="text-sm text-zinc-300">{item.action}</span>
                  <kbd className="font-mono text-xs px-2.5 py-1 rounded-md bg-[#0b0c0e] border border-white/[0.1] text-zinc-100 w-fit shrink-0">
                    {item.keys}
                  </kbd>
                </div>
              ))}
            </div>
          </section>

          {/* How SnipSnip works */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="surface-panel rounded-2xl p-6 space-y-2.5">
              <div className="inline-flex p-2 rounded-lg bg-indigo-500/12 border border-indigo-400/20 text-indigo-400">
                <FileCode className="size-4" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-white">
                Multi-file snippets
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Open any snippet to add, rename, copy, or delete files inside
                it. Syntax highlighting is automatically suggested from each
                file extension, such as <span className="font-mono text-zinc-200">.ts</span>,{" "}
                <span className="font-mono text-zinc-200">.py</span>, or{" "}
                <span className="font-mono text-zinc-200">.sql</span>.
              </p>
            </div>

            <div className="surface-panel rounded-2xl p-6 space-y-2.5">
              <div className="inline-flex p-2 rounded-lg bg-indigo-500/12 border border-indigo-400/20 text-indigo-400">
                <Search className="size-4" aria-hidden="true" />
              </div>
              <h2 className="text-base font-semibold text-white">
                Finding snippets quickly
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                On{" "}
                <Link
                  href="/snippets"
                  className="text-indigo-300 hover:text-indigo-200 underline underline-offset-4"
                >
                  My Snippets
                </Link>
                , search across titles, descriptions, frameworks, and languages.
                Click any framework or language in your Dashboard to jump to a
                filtered view.
              </p>
            </div>
          </section>

          {/* Source repository */}
          <section className="surface-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-500/12 border border-indigo-400/20 text-indigo-400 shrink-0">
                <Code2 className="size-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">
                  Source & issues
                </h2>
                <p className="text-sm text-zinc-400">
                  Report bugs or view the frontend repository on GitHub.
                </p>
              </div>
            </div>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-white/[0.1] bg-white/[0.03] text-sm font-medium text-zinc-200 hover:bg-white/[0.08] hover:text-white transition-colors shrink-0"
            >
              <span>Open GitHub</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          </section>
        </main>
      </div>
    </div>
  );
}
