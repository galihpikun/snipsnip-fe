"use client";

import { useState } from "react";
import { Loader2, Pin } from "lucide-react";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { useSWRConfig } from "swr";
import { API_URL } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface PinSnippetButtonProps {
  snippetId: string;
  snippetTitle?: string;
  isPinned: boolean;
  variant?: "card" | "header";
  className?: string;
  onToggled?: (nextPinned: boolean) => void;
}

export function PinSnippetButton({
  snippetId,
  snippetTitle,
  isPinned,
  variant = "card",
  className,
  onToggled,
}: PinSnippetButtonProps) {
  const { mutate } = useSWRConfig();
  const [isUpdating, setIsUpdating] = useState(false);

  async function handleTogglePin(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (isUpdating) return;

    const nextPinned = !isPinned;
    setIsUpdating(true);
    try {
      const response = await fetch(`${API_URL}/api/snippets/${snippetId}/pin`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
        body: JSON.stringify({ is_pinned: nextPinned }),
      });

      const result = await response.json().catch(() => ({}));

      if (response.ok) {
        toast.success(nextPinned ? "Snippet pinned" : "Snippet unpinned");
        mutate(
          (key) =>
            (Array.isArray(key) && key[0] === `${API_URL}/api/snippets`) ||
            (typeof key === "string" &&
              key.startsWith(`${API_URL}/api/snippets`)),
          undefined,
          { revalidate: true },
        );
        onToggled?.(nextPinned);
      } else {
        toast.error(result.message || "Could not update pin status");
      }
    } catch {
      toast.error("Could not update pin status. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  }

  const label = isPinned
    ? snippetTitle
      ? `Unpin ${snippetTitle}`
      : "Unpin snippet"
    : snippetTitle
      ? `Pin ${snippetTitle}`
      : "Pin snippet";

  if (variant === "header") {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleTogglePin}
        disabled={isUpdating}
        aria-pressed={isPinned}
        aria-label={label}
        className={cn(
          "h-9 gap-1.5",
          isPinned
            ? "border-indigo-400/35 bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/25 hover:text-white"
            : "border-white/[0.1] bg-white/[0.03] text-zinc-200 hover:text-white hover:bg-white/[0.07]",
          className,
        )}
      >
        {isUpdating ? (
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
        ) : (
          <Pin
            className={cn("size-3.5", isPinned && "fill-current")}
            aria-hidden="true"
          />
        )}
        <span>{isPinned ? "Pinned" : "Pin"}</span>
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleTogglePin}
      disabled={isUpdating}
      aria-pressed={isPinned}
      aria-label={label}
      title={isPinned ? "Unpin snippet" : "Pin snippet"}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-lg transition-all shrink-0",
        isPinned
          ? "bg-indigo-500/15 text-indigo-300 border border-indigo-400/25 hover:bg-indigo-500/25 hover:text-indigo-200 opacity-100"
          : "text-zinc-400 hover:text-indigo-300 hover:bg-indigo-500/10 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 focus-visible:opacity-100",
        className,
      )}
    >
      {isUpdating ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <Pin
          className={cn("size-4", isPinned && "fill-current")}
          aria-hidden="true"
        />
      )}
    </button>
  );
}
