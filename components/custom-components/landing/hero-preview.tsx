"use client";

import { useState } from "react";
import { Check, Copy, FileCode } from "lucide-react";
import { cn } from "@/lib/utils";

interface DemoFile {
  name: string;
  language: string;
  lines: Array<Array<{ text: string; className?: string }>>;
}

const DEMO_FILES: DemoFile[] = [
  {
    name: "auth.ts",
    language: "TypeScript",
    lines: [
      [
        { text: "import", className: "text-indigo-300" },
        { text: " jwt ", className: "text-zinc-100" },
        { text: "from", className: "text-indigo-300" },
        { text: ' "jsonwebtoken"', className: "text-amber-300" },
        { text: ";", className: "text-zinc-400" },
      ],
      [],
      [
        { text: "export function", className: "text-indigo-300" },
        { text: " signToken", className: "text-emerald-300" },
        { text: "(userId: ", className: "text-zinc-300" },
        { text: "string", className: "text-indigo-200" },
        { text: ") {", className: "text-zinc-300" },
      ],
      [
        { text: "  return", className: "text-indigo-300" },
        { text: " jwt.sign({ id: userId }, ", className: "text-zinc-200" },
        { text: "process.env.JWT_SECRET!", className: "text-zinc-100" },
        { text: ", {", className: "text-zinc-300" },
      ],
      [
        { text: "    expiresIn: ", className: "text-zinc-200" },
        { text: '"7d"', className: "text-amber-300" },
        { text: ",", className: "text-zinc-400" },
      ],
      [{ text: "  });", className: "text-zinc-300" }],
      [{ text: "}", className: "text-zinc-300" }],
    ],
  },
  {
    name: "middleware.ts",
    language: "TypeScript",
    lines: [
      [
        { text: "export function", className: "text-indigo-300" },
        { text: " requireAuth", className: "text-emerald-300" },
        { text: "(req, res, next) {", className: "text-zinc-300" },
      ],
      [
        { text: "  const", className: "text-indigo-300" },
        { text: " header = req.headers.authorization;", className: "text-zinc-200" },
      ],
      [
        { text: "  if", className: "text-indigo-300" },
        { text: " (!header?.startsWith(", className: "text-zinc-200" },
        { text: '"Bearer "', className: "text-amber-300" },
        { text: ")) {", className: "text-zinc-300" },
      ],
      [
        { text: "    return", className: "text-indigo-300" },
        { text: " res.status(", className: "text-zinc-200" },
        { text: "401", className: "text-emerald-300" },
        { text: ").json({ error: ", className: "text-zinc-200" },
        { text: '"Unauthorized"', className: "text-amber-300" },
        { text: " });", className: "text-zinc-300" },
      ],
      [{ text: "  }", className: "text-zinc-300" }],
      [{ text: "  return next();", className: "text-zinc-200" }],
      [{ text: "}", className: "text-zinc-300" }],
    ],
  },
];

function fileToPlainText(file: DemoFile) {
  return file.lines.map((line) => line.map((token) => token.text).join("")).join("\n");
}

export function HeroPreview() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeFile = DEMO_FILES[activeIndex];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(fileToPlainText(activeFile));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="surface-glass rounded-2xl overflow-hidden text-left">
      {/* File tab header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 border-b border-white/[0.08] bg-white/[0.02]">
        <div
          className="flex items-center gap-1"
          role="tablist"
          aria-label="Preview snippet files"
        >
          {DEMO_FILES.map((file, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={file.name}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveIndex(index);
                  setCopied(false);
                }}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono transition-colors min-h-[34px]",
                  isActive
                    ? "bg-[#1e1f2a] text-white border border-white/[0.09]"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04] border border-transparent",
                )}
              >
                <FileCode
                  className={cn(
                    "size-3.5 shrink-0",
                    isActive ? "text-indigo-400" : "text-zinc-400",
                  )}
                  aria-hidden="true"
                />
                <span>{file.name}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-400/20">
            Express.js
          </span>
          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy ${activeFile.name}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg text-xs font-medium text-zinc-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-colors"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-emerald-400" aria-hidden="true" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code area */}
      <div className="overflow-x-auto px-4 py-5 font-mono text-[13px] leading-6 bg-[#0d0e12]/70">
        {activeFile.lines.map((tokens, lineIdx) => (
          <div key={lineIdx} className="flex">
            <span
              className="w-7 shrink-0 select-none text-zinc-500 text-right pr-4"
              aria-hidden="true"
            >
              {lineIdx + 1}
            </span>
            <span className="whitespace-pre">
              {tokens.length === 0
                ? " "
                : tokens.map((token, tokenIdx) => (
                    <span key={tokenIdx} className={token.className}>
                      {token.text}
                    </span>
                  ))}
            </span>
          </div>
        ))}
      </div>

      {/* Subtle footer metadata strip */}
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-white/[0.07] bg-white/[0.015] text-xs text-zinc-400">
        <span className="font-mono">{activeFile.language}</span>
        <span>2 files in JWT Auth snippet</span>
      </div>
    </div>
  );
}
