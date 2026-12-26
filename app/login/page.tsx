"use client";

import { LoginForm } from "@/components/login-form";
import { Code2, FileCode } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2 bg-[#0b0c0e] text-zinc-100">
      {/* Left column: frosted form card */}
      <div className="relative ambient-indigo-subtle flex flex-col gap-4 p-6 md:p-10">
        <header className="flex justify-center md:justify-start">
          <Link href="/" className="flex items-center gap-2.5 min-h-[44px]">
            <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-500/15 border border-indigo-500/25 text-indigo-400">
              <Code2 className="size-4" aria-hidden="true" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-semibold text-[15px] text-white tracking-tight">
                SnipSnip
              </span>
              <span className="text-[11px] text-indigo-300 font-medium">
                Developer workspace
              </span>
            </div>
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center py-8">
          <div className="surface-glass w-full max-w-sm p-6 sm:p-8 rounded-2xl">
            <LoginForm />
          </div>
        </main>
      </div>

      {/* Right column: grounded matte workspace context */}
      <aside className="hidden lg:flex flex-col items-center justify-center p-12 bg-[#101114] border-l border-white/[0.07]">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2.5">
            <h2 className="text-2xl font-semibold text-white tracking-tight">
              Your snippet library, right where you left it
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Sign in to browse multi-file snippets, filter by framework or
              language, and edit directly in Monaco.
            </p>
          </div>

          <div className="surface-panel rounded-xl overflow-hidden text-xs font-mono">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.07] bg-white/[0.02]">
              <span className="text-zinc-100 font-sans font-medium text-sm">
                JWT Auth Middleware
              </span>
              <span className="font-sans px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-400/20">
                Express.js
              </span>
            </div>
            <div className="divide-y divide-white/[0.06]">
              <div className="flex items-center gap-2.5 px-4 py-2.5 text-white bg-[#1a1b24]/60">
                <FileCode className="size-3.5 text-indigo-400" aria-hidden="true" />
                <span>verifyToken.ts</span>
              </div>
              <div className="flex items-center gap-2.5 px-4 py-2.5 text-zinc-300">
                <FileCode className="size-3.5 text-zinc-400" aria-hidden="true" />
                <span>generateToken.ts</span>
              </div>
              <div className="flex items-center gap-2.5 px-4 py-2.5 text-zinc-300">
                <FileCode className="size-3.5 text-zinc-400" aria-hidden="true" />
                <span>auth.types.ts</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
