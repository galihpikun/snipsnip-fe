"use client";

import { LoginForm } from "@/components/login-form";
import { Code2 } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2 bg-[#0b0c0e] text-zinc-100">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link href="/" className="flex items-center gap-3 font-medium">
            <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
              <Code2 className="size-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base text-white tracking-wide">SnipSnip</span>
              <span className="text-[9px] text-[#818cf8] tracking-wider font-bold -mt-0.5">DEVELOPER WORKSPACE</span>
            </div>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm p-6 sm:p-8 bg-[#121316] border border-zinc-800 rounded-2xl shadow-xl shadow-black/40">
            <LoginForm />
          </div>
        </div>
      </div>
      <div className="relative hidden bg-[#121316] border-l border-zinc-900 lg:flex flex-col items-center justify-center p-12 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-950/20 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-md text-center space-y-4 relative z-10">
          <div className="inline-flex p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl mb-2">
            <Code2 className="h-10 w-10 text-indigo-400" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Manage your code snippets cleanly
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            Organize multi-file snippets, manage your frameworks and languages, and share developer workflows in one fast workspace.
          </p>
        </div>
      </div>
    </div>
  );
}
