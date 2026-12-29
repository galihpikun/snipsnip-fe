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
          h1: ({ className: elementClassName, ...props }) => (
            <h1
              className={cn(
                "text-3xl font-semibold tracking-tight text-white pb-2 mb-4 mt-6 first:mt-0 border-b border-white/[0.12]",
                elementClassName,
              )}
              {...props}
            />
          ),
          h2: ({ className: elementClassName, ...props }) => (
            <h2
              className={cn(
                "text-2xl font-semibold tracking-tight text-white pb-1.5 mb-3 mt-6 first:mt-0 border-b border-white/[0.1]",
                elementClassName,
              )}
              {...props}
            />
          ),
          h3: ({ className: elementClassName, ...props }) => (
            <h3
              className={cn(
                "text-xl font-semibold tracking-tight text-white mb-2.5 mt-5 first:mt-0",
                elementClassName,
              )}
              {...props}
            />
          ),
          h4: ({ className: elementClassName, ...props }) => (
            <h4
              className={cn(
                "text-base font-semibold text-white mb-2 mt-4 first:mt-0",
                elementClassName,
              )}
              {...props}
            />
          ),
          h5: ({ className: elementClassName, ...props }) => (
            <h5
              className={cn(
                "text-sm font-semibold text-zinc-100 mb-2 mt-4 first:mt-0",
                elementClassName,
              )}
              {...props}
            />
          ),
          h6: ({ className: elementClassName, ...props }) => (
            <h6
              className={cn(
                "text-xs font-semibold uppercase tracking-wide text-zinc-400 mb-2 mt-4 first:mt-0",
                elementClassName,
              )}
              {...props}
            />
          ),
          p: ({ className: elementClassName, ...props }) => (
            <p className={cn("mb-4 last:mb-0 text-zinc-200", elementClassName)} {...props} />
          ),
          a: ({ className: elementClassName, ...props }) => (
            <a
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "text-indigo-400 hover:text-indigo-300 underline underline-offset-2",
                elementClassName,
              )}
              {...props}
            />
          ),
          strong: ({ className: elementClassName, ...props }) => (
            <strong className={cn("font-semibold text-white", elementClassName)} {...props} />
          ),
          em: ({ className: elementClassName, ...props }) => (
            <em className={cn("italic text-zinc-200", elementClassName)} {...props} />
          ),
          del: ({ className: elementClassName, ...props }) => (
            <del className={cn("line-through text-zinc-400", elementClassName)} {...props} />
          ),
          ul: ({ className: elementClassName, ...props }) => (
            <ul
              className={cn(
                "list-disc pl-6 mb-4 space-y-1.5 marker:text-zinc-500 [&.contains-task-list]:list-none [&.contains-task-list]:pl-1",
                elementClassName,
              )}
              {...props}
            />
          ),
          ol: ({ className: elementClassName, ...props }) => (
            <ol
              className={cn(
                "list-decimal pl-6 mb-4 space-y-1.5 marker:text-zinc-400",
                elementClassName,
              )}
              {...props}
            />
          ),
          li: ({ className: elementClassName, ...props }) => (
            <li
              className={cn(
                "leading-relaxed [&>p]:mb-1.5 [&>ul]:mt-1.5 [&>ol]:mt-1.5 [&.task-list-item]:flex [&.task-list-item]:items-start [&.task-list-item]:gap-2",
                elementClassName,
              )}
              {...props}
            />
          ),
          blockquote: ({ className: elementClassName, ...props }) => (
            <blockquote
              className={cn(
                "border-l-4 border-white/[0.18] pl-4 py-0.5 my-4 text-zinc-400 italic [&>p]:text-zinc-400",
                elementClassName,
              )}
              {...props}
            />
          ),
          hr: ({ className: elementClassName, ...props }) => (
            <hr className={cn("my-6 border-white/[0.12]", elementClassName)} {...props} />
          ),
          pre: ({ className: elementClassName, ...props }) => (
            <pre
              className={cn(
                "my-4 overflow-x-auto rounded-lg border border-white/[0.08] bg-[#14151a] p-4 font-mono text-[13px] leading-relaxed text-zinc-100 [&_code]:bg-transparent [&_code]:p-0 [&_code]:border-0 [&_code]:text-[13px]",
                elementClassName,
              )}
              {...props}
            />
          ),
          code: ({ className: elementClassName, ...props }) => (
            <code
              className={cn(
                "rounded-md bg-white/[0.08] border border-white/[0.06] px-1.5 py-0.5 font-mono text-[0.875em] text-zinc-100",
                elementClassName,
              )}
              {...props}
            />
          ),
          table: ({ className: elementClassName, ...props }) => (
            <div className="my-4 overflow-x-auto rounded-lg border border-white/[0.1]">
              <table
                className={cn("w-full border-collapse text-sm", elementClassName)}
                {...props}
              />
            </div>
          ),
          thead: ({ className: elementClassName, ...props }) => (
            <thead className={cn("bg-white/[0.04]", elementClassName)} {...props} />
          ),
          tr: ({ className: elementClassName, ...props }) => (
            <tr
              className={cn(
                "border-b border-white/[0.08] last:border-b-0 even:bg-white/[0.015]",
                elementClassName,
              )}
              {...props}
            />
          ),
          th: ({ className: elementClassName, ...props }) => (
            <th
              className={cn(
                "px-3.5 py-2.5 text-left font-semibold text-white border-r border-white/[0.08] last:border-r-0",
                elementClassName,
              )}
              {...props}
            />
          ),
          td: ({ className: elementClassName, ...props }) => (
            <td
              className={cn(
                "px-3.5 py-2.5 text-zinc-200 border-r border-white/[0.08] last:border-r-0",
                elementClassName,
              )}
              {...props}
            />
          ),
          input: ({ className: elementClassName, type, ...props }) => {
            if (type === "checkbox") {
              return (
                <input
                  type="checkbox"
                  disabled
                  className={cn(
                    "mt-1 size-4 rounded border-white/20 bg-white/[0.05] accent-indigo-500 shrink-0",
                    elementClassName,
                  )}
                  {...props}
                />
              );
            }
            return <input type={type} className={elementClassName} {...props} />;
          },
          img: ({ className: elementClassName, alt, ...props }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              alt={alt ?? ""}
              className={cn("max-w-full rounded-lg border border-white/[0.08] my-4", elementClassName)}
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
