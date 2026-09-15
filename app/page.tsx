import Link from "next/link";
import { Code2, FolderOpen, Files, MonitorDot, ArrowRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

const GITHUB_URL = "https://github.com/galihpikun/snipsnip-fe";

const features = [
  {
    icon: FolderOpen,
    title: "Organize your snippets",
    description:
      "Categorize by framework and language. Find any snippet instantly.",
  },
  {
    icon: Files,
    title: "Multiple files per snippet",
    description:
      "Group related files together in a single snippet workspace.",
  },
  {
    icon: MonitorDot,
    title: "Monaco Editor-powered workspace",
    description:
      "Rich syntax highlighting and editing, built for developers.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#0b0c0e] text-zinc-100">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-zinc-800 bg-[#0b0c0e]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
              <Code2 className="size-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base text-white tracking-wide">SnipSnip</span>
              <span className="text-[9px] text-[#818cf8] tracking-wider font-bold -mt-0.5">DEVELOPER WORKSPACE</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                variant="outline"
                className="border-zinc-800 text-zinc-300 hover:text-black hover:bg-white cursor-pointer gap-2 bg-[#16171b]"
              >
                <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.333-1.754-1.333-1.754-1.089-.745.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.694.825.576C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
                Visit GitHub
              </Button>
            </a>
            <Link href="/login">
              <Button className="bg-[#6366f1] hover:bg-[#4f46e5] text-white cursor-pointer shadow-lg shadow-indigo-500/10">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 py-24 md:py-32">
        <div className="mx-auto max-w-2xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-zinc-800 bg-[#121316] text-xs font-medium text-zinc-400">
            <Code2 className="size-3.5 text-indigo-400" />
            Developer-first snippet manager
          </div>

          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
            Your Code. Organized.
            <br />
            Ready to Reuse.
          </h1>

          <p className="text-lg text-zinc-400 max-w-md mx-auto leading-relaxed">
            Store, organize, and manage your code snippets in one simple workspace.
          </p>

          <div className="pt-2">
            <Link href="/login">
              <Button className="bg-[#6366f1] hover:bg-[#4f46e5] text-white cursor-pointer shadow-lg shadow-indigo-500/10 gap-2 px-6 py-5 text-base font-medium">
                Sign In
                <ArrowRight className="size-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Code preview card */}
        <div className="mx-auto mt-16 w-full max-w-xl">
          <div className="rounded-xl border border-zinc-800 bg-[#121316] overflow-hidden shadow-2xl shadow-black/40">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-800">
              <div className="flex gap-1.5">
                <span className="size-2.5 rounded-full bg-zinc-700" />
                <span className="size-2.5 rounded-full bg-zinc-700" />
                <span className="size-2.5 rounded-full bg-zinc-700" />
              </div>
              <div className="flex items-center gap-2 ml-3">
                <span className="text-[11px] font-bold tracking-wide uppercase px-2.5 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-md">
                  Next.js
                </span>
                <span className="text-[11px] font-bold tracking-wide uppercase px-2.5 py-0.5 bg-zinc-800 text-zinc-400 rounded-md">
                  TypeScript
                </span>
              </div>
            </div>
            <div className="px-5 py-4 font-mono text-sm leading-6 text-zinc-400">
              <p><span className="text-indigo-400">export default</span> <span className="text-emerald-400">function</span> <span className="text-white">Home</span>() {"{"}</p>
              <p className="pl-4"><span className="text-indigo-400">return</span> (</p>
              <p className="pl-8"><span className="text-zinc-500">&lt;</span><span className="text-emerald-400">main</span><span className="text-zinc-500">&gt;</span></p>
              <p className="pl-12"><span className="text-zinc-500">&lt;</span><span className="text-emerald-400">h1</span><span className="text-zinc-500">&gt;</span><span className="text-amber-300">Hello, SnipSnip</span><span className="text-zinc-500">&lt;/</span><span className="text-emerald-400">h1</span><span className="text-zinc-500">&gt;</span></p>
              <p className="pl-8"><span className="text-zinc-500">&lt;/</span><span className="text-emerald-400">main</span><span className="text-zinc-500">&gt;</span></p>
              <p className="pl-4">)</p>
              <p>{"}"}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-zinc-800 bg-[#0b0c0e]">
        <div className="mx-auto max-w-5xl px-6 py-20 md:py-24">
          <h2 className="text-2xl font-bold tracking-tight text-white text-center mb-12">
            Everything you need, nothing you don&apos;t.
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="p-5 bg-[#121316] border border-zinc-800 rounded-xl"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-indigo-500/10 rounded-lg">
                    <feature.icon className="h-5 w-5 text-indigo-400" />
                  </div>
                  <span className="text-sm font-semibold text-white">{feature.title}</span>
                </div>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 bg-[#0b0c0e]">
        <div className="mx-auto max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex size-6 items-center justify-center rounded-md bg-indigo-500/10 text-indigo-400">
              <Code2 className="size-3.5" />
            </div>
            <span className="font-bold text-sm text-white tracking-wide">SnipSnip</span>
          </Link>

          <div className="flex items-center gap-6 text-sm text-zinc-500">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-300 transition-colors flex items-center gap-1.5"
            >
              GitHub
              <ExternalLink className="size-3" />
            </a>
            <span>&copy; {new Date().getFullYear()} SnipSnip</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
