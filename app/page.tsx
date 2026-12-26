import Link from "next/link";
import { Code2, ExternalLink, FileCode, FolderOpen, MonitorDot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroPreview } from "@/components/custom-components/landing/hero-preview";

const GITHUB_URL = "https://github.com/galihpikun/snipsnip-fe";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#0b0c0e] text-zinc-100 overflow-x-clip">
      {/* Frosted Sticky Navbar */}
      <header className="surface-glass-bar sticky top-0 z-50">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 sm:px-6 gap-4">
          <Link href="/" className="flex items-center gap-2.5 min-h-[44px]">
            <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 shrink-0">
              <Code2 className="size-4" aria-hidden="true" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-semibold text-[15px] text-white tracking-tight">
                SnipSnip
              </span>
              <span className="text-[11px] text-indigo-300 font-medium hidden sm:block">
                Developer workspace
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3" aria-label="Primary">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-2 h-10 px-3.5 rounded-lg border border-white/[0.09] bg-white/[0.03] text-sm font-medium text-zinc-200 hover:bg-white/[0.07] hover:text-white transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-4 fill-current shrink-0"
                aria-hidden="true"
              >
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.333-1.754-1.333-1.754-1.089-.745.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.694.825.576C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
              <span>GitHub</span>
            </a>
            <Link
              href="/login"
              className="inline-flex items-center justify-center h-10 px-4 rounded-lg text-sm font-medium text-zinc-200 hover:text-white hover:bg-white/[0.06] transition-colors"
            >
              Sign in
            </Link>
            <Button
              asChild
              className="h-10 px-4 rounded-lg bg-[#4f46e5] hover:bg-[#4338ca] text-white text-sm font-medium"
            >
              <Link href="/signup">Create account</Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative ambient-indigo px-5 sm:px-6 pt-16 pb-20 md:pt-24 md:pb-28">
          <div className="mx-auto max-w-2xl text-center space-y-5">
            <h1 className="text-[clamp(2rem,4.5vw,3.25rem)] font-bold tracking-tight text-white leading-[1.12]">
              Keep your code snippets organized and ready to reuse.
            </h1>

            <p className="text-base sm:text-lg text-zinc-400 max-w-lg mx-auto leading-relaxed">
              Group multi-file snippets by framework and language, then edit them
              anytime inside a built-in Monaco workspace.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-3">
              <Button
                asChild
                className="h-11 px-6 rounded-lg bg-[#4f46e5] hover:bg-[#4338ca] text-white text-sm font-medium"
              >
                <Link href="/signup">Create free account</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-11 px-6 rounded-lg border-white/[0.12] bg-white/[0.03] text-zinc-100 hover:bg-white/[0.08] hover:text-white text-sm font-medium"
              >
                <Link href="/login">Sign in to workspace</Link>
              </Button>
            </div>
          </div>

          {/* Focal Glass Code Preview */}
          <div className="mx-auto mt-12 md:mt-16 w-full max-w-2xl">
            <HeroPreview />
          </div>
        </section>

        {/* Features Section - asymmetric matte layout */}
        <section className="border-t border-white/[0.07] px-5 sm:px-6 py-16 md:py-24">
          <div className="mx-auto max-w-5xl space-y-10">
            <div className="max-w-xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Built around how snippets actually live in projects
              </h2>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                A focused workspace for the middleware, hooks, configs, and helpers
                you reach for every week.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Primary wide card */}
              <div className="surface-panel rounded-2xl p-6 sm:p-7 lg:col-span-7 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <div className="inline-flex p-2.5 rounded-lg bg-indigo-500/12 border border-indigo-400/20 text-indigo-400">
                    <FolderOpen className="size-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    Multiple files inside one snippet
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed max-w-md">
                    Keep a controller, route definition, and validation schema
                    together under one title instead of scattering them across
                    separate notes.
                  </p>
                </div>

                {/* Real structural workspace mini-list */}
                <div className="rounded-xl border border-white/[0.07] bg-[#0b0c0e] divide-y divide-white/[0.06] text-xs font-mono">
                  <div className="flex items-center justify-between px-4 py-2.5 text-zinc-100 bg-[#1a1b24]/60">
                    <span className="flex items-center gap-2">
                      <FileCode className="size-3.5 text-indigo-400" aria-hidden="true" />
                      auth.controller.ts
                    </span>
                    <span className="text-zinc-400">TypeScript</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-2.5 text-zinc-300">
                    <span className="flex items-center gap-2">
                      <FileCode className="size-3.5 text-zinc-400" aria-hidden="true" />
                      auth.routes.ts
                    </span>
                    <span className="text-zinc-400">TypeScript</span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-2.5 text-zinc-300">
                    <span className="flex items-center gap-2">
                      <FileCode className="size-3.5 text-zinc-400" aria-hidden="true" />
                      jwt.config.json
                    </span>
                    <span className="text-zinc-400">JSON</span>
                  </div>
                </div>
              </div>

              {/* Right stacked supporting cards */}
              <div className="lg:col-span-5 flex flex-col gap-5">
                <div className="surface-panel rounded-2xl p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="inline-flex p-2.5 rounded-lg bg-indigo-500/12 border border-indigo-400/20 text-indigo-400">
                      <Code2 className="size-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-semibold text-white">
                      Filter by framework and language
                    </h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      Search across titles and descriptions, or narrow down your
                      library by stack in one click.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-400/20">
                      Next.js
                    </span>
                    <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
                      Express.js
                    </span>
                    <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
                      TypeScript
                    </span>
                  </div>
                </div>

                <div className="surface-panel rounded-2xl p-6 flex-1 space-y-2.5">
                  <div className="inline-flex p-2.5 rounded-lg bg-indigo-500/12 border border-indigo-400/20 text-indigo-400">
                    <MonitorDot className="size-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-white">
                    Monaco editor built right in
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    Edit with full syntax highlighting, rename files inline, copy
                    to clipboard, and save directly with{" "}
                    <kbd className="font-mono text-xs px-1.5 py-0.5 rounded bg-white/[0.07] border border-white/[0.1] text-zinc-200">
                      Ctrl+S
                    </kbd>
                    .
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.07] px-5 sm:px-6 py-8">
        <div className="mx-auto max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 min-h-[40px]">
            <div className="flex size-6 items-center justify-center rounded-md bg-indigo-500/15 border border-indigo-500/25 text-indigo-400">
              <Code2 className="size-3.5" aria-hidden="true" />
            </div>
            <span className="font-semibold text-sm text-white tracking-tight">
              SnipSnip
            </span>
          </Link>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-zinc-400">
            <Link href="/login" className="hover:text-white transition-colors">
              Sign in
            </Link>
            <Link href="/signup" className="hover:text-white transition-colors">
              Create account
            </Link>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors inline-flex items-center gap-1.5"
            >
              GitHub
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
            <span className="text-zinc-400">&copy; {new Date().getFullYear()} SnipSnip</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
