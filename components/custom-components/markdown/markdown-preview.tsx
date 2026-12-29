"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

interface MarkdownPreviewProps {
  content: string;
  className?: string;
}

export function MarkdownPreview({ content, className }: MarkdownPreviewProps) {
  if (!content.trim()) {
    return (
      <div
        className={cn(
          "flex h-full min-h-[320px] items-center justify-center p-8 text-center text-sm text-zinc-400",
          className,
        )}
      >
        Nothing to preview yet. Switch to Edit or Split to write Markdown.
      </div>
    );
  }

  return (
    <article
      className={cn(
        "markdown-github h-full overflow-y-auto px-6 sm:px-8 py-6 text-[15px] leading-relaxed text-zinc-200 break-words",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ className: c, ...props }) => (
            <h1
              className={cn(
                "text-3xl font-semibold tracking-tight text-white pb-2 mb-4 mt-6 first:mt-0 border-b border-white/[0.12]",
                c,
              )}
              {...props}
            />
          ),
          h2: ({ className: c, ...props }) => (
            <h2
              className={cn(
                "text-2xl font-semibold tracking-tight text-white pb-1.5 mb-3 mt-6 first:mt-0 border-b border-white/[0.1]",
                c,
              )}
              {...props}
            />
          ),
          h3: ({ className: c, ...props }) => (
            <h3
              className={cn(
                "text-xl font-semibold tracking-tight text-white mb-2.5 mt-5 first:mt-0",
                c,
              )}
              {...props}
            />
          ),
          h4: ({ className: c, ...props }) => (
            <h4
              className={cn(
                "text-base font-semibold text-white mb-2 mt-4 first:mt-0",
                c,
              )}
              {...props}
            />
          ),
          h5: ({ className: c, ...props }) => (
            <h5
              className={cn(
                "text-sm font-semibold text-zinc-100 mb-2 mt-4 first:mt-0",
                c,
              )}
              {...props}
            />
          ),
          h6: ({ className: c, ...props }) => (
            <h6
              className={cn(
                "text-xs font-semibold uppercase tracking-wide text-zinc-400 mb-2 mt-4 first:mt-0",
                c,
              )}
              {...props}
            />
          ),
          p: ({ className: c, ...props }) => (
            <p className={cn("mb-4 last:mb-0 text-zinc-200", c)} {...props} />
          ),
          a: ({ className: c, ...props }) => (
            <a
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "text-indigo-400 hover:text-indigo-300 underline underline-offset-2",
                c,
              )}
              {...props}
            />
          ),
          strong: ({ className: c, ...props }) => (
            <strong className={cn("font-semibold text-white", c)} {...props} />
          ),
          em: ({ className: c, ...props }) => (
            <em className={cn("italic text-zinc-200", c)} {...props} />
          ),
          del: ({ className: c, ...props }) => (
            <del className={cn("line-through text-zinc-400", c)} {...props} />
          ),
          ul: ({ className: c, ...props }) => (
            <ul
              className={cn(
                "list-disc pl-6 mb-4 space-y-1.5 marker:text-zinc-500 [&.contains-task-list]:list-none [&.contains-task-list]:pl-1",
                c,
              )}
              {...props}
            />
          ),
          ol: ({ className: c, ...props }) => (
            <ol
              className={cn(
                "list-decimal pl-6 mb-4 space-y-1.5 marker:text-zinc-400",
                c,
              )}
              {...props}
            />
          ),
          li: ({ className: c, ...props }) => (
            <li
              className={cn(
                "leading-relaxed [&>p]:mb-1.5 [&>ul]:mt-1.5 [&>ol]:mt-1.5 [&.task-list-item]:flex [&.task-list-item]:items-start [&.task-list-item]:gap-2",
                c,
              )}
              {...props}
            />
          ),
          blockquote: ({ className: c, ...props }) => (
            <blockquote
              className={cn(
                "border-l-4 border-white/[0.18] pl-4 py-0.5 my-4 text-zinc-400 italic [&>p]:text-zinc-400",
                c,
              )}
              {...props}
            />
          ),
          hr: ({ className: c, ...props }) => (
            <hr className={cn("my-6 border-white/[0.12]", c)} {...props} />
          ),
          pre: ({ className: c, ...props }) => (
            <pre
              className={cn(
                "my-4 overflow-x-auto rounded-lg border border-white/[0.08] bg-[#14151a] p-4 font-mono text-[13px] leading-relaxed text-zinc-100 [&_code]:bg-transparent [&_code]:p-0 [&_code]:border-0 [&_code]:text-[13px]",
                c,
              )}
              {...props}
            />
          ),
          code: ({ className: c, ...props }) => (
            <code
              className={cn(
                "rounded-md bg-white/[0.08] border border-white/[0.06] px-1.5 py-0.5 font-mono text-[0.875em] text-zinc-100",
                c,
              )}
              {...props}
            />
          ),
          table: ({ className: c, ...props }) => (
            <div className="my-4 overflow-x-auto rounded-lg border border-white/[0.1]">
              <table
                className={cn("w-full border-collapse text-sm", c)}
                {...props}
              />
            </div>
          ),
          thead: ({ className: c, ...props }) => (
            <thead className={cn("bg-white/[0.04]", c)} {...props} />
          ),
          tr: ({ className: c, ...props }) => (
            <tr
              className={cn(
                "border-b border-white/[0.08] last:border-b-0 even:bg-white/[0.015]",
                c,
              )}
              {...props}
            />
          ),
          th: ({ className: c, ...props }) => (
            <th
              className={cn(
                "px-3.5 py-2.5 text-left font-semibold text-white border-r border-white/[0.08] last:border-r-0",
                c,
              )}
              {...props}
            />
          ),
          td: ({ className: c, ...props }) => (
            <td
              className={cn(
                "px-3.5 py-2.5 text-zinc-200 border-r border-white/[0.08] last:border-r-0",
                c,
              )}
              {...props}
            />
          ),
          input: ({ className: c, type, ...props }) => {
            if (type === "checkbox") {
              return (
                <input
                  type="checkbox"
                  disabled
                  className={cn(
                    "mt-1 size-4 rounded border-white/20 bg-white/[0.05] accent-indigo-500 shrink-0",
                    c,
                  )}
                  {...props}
                />
              );
            }
            return <input type={type} className={c} {...props} />;
          },
          img: ({ className: c, alt, ...props }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt={alt ?? ""}
              className={cn("max-w-full rounded-lg border border-white/[0.08] my-4", c)}
              {...props}
            />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}
