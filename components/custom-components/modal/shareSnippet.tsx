"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  Lock,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import Cookies from "js-cookie";
import { useSWRConfig } from "swr";
import { API_URL } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ShareSnippetDialogProps {
  snippet: {
    id: string;
    title: string;
    is_public?: boolean;
    share_id?: string | null;
  };
}

export function ShareSnippetDialog({ snippet }: ShareSnippetDialogProps) {
  const { mutate } = useSWRConfig();
  const [open, setOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [localShareState, setLocalShareState] = useState<{
    isPublic: boolean;
    shareId: string | null;
  } | null>(null);

  const isPublic = localShareState?.isPublic ?? Boolean(snippet.is_public);
  const shareId = localShareState?.shareId ?? snippet.share_id ?? null;

  const shareUrl =
    open && shareId && typeof window !== "undefined"
      ? `${window.location.origin}/share/${shareId}`
      : "";

  async function handleToggleShare(nextPublic: boolean) {
    if (isUpdating) return;
    setIsUpdating(true);
    try {
      const response = await fetch(`${API_URL}/api/snippets/${snippet.id}/share`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
        body: JSON.stringify({ is_public: nextPublic }),
      });

      const result = await response.json().catch(() => ({}));

      if (response.ok && result.data) {
        setLocalShareState({
          isPublic: Boolean(result.data.is_public),
          shareId: result.data.share_id ?? null,
        });
        toast.success(
          nextPublic ? "Public share link enabled" : "Share link disabled",
        );
        mutate(
          (key) =>
            (Array.isArray(key) && key[0] === `${API_URL}/api/snippets`) ||
            (typeof key === "string" &&
              key.startsWith(`${API_URL}/api/snippets`)),
          undefined,
          { revalidate: true },
        );
      } else {
        toast.error(result.message || "Could not update sharing settings");
      }
    } catch {
      toast.error("Could not update sharing settings. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleCopyLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Share link copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy link");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) {
          setCopied(false);
          setLocalShareState(null);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            "h-9 gap-1.5",
            isPublic
              ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20 hover:text-white"
              : "border-white/[0.1] bg-white/[0.03] text-zinc-200 hover:text-white hover:bg-white/[0.07]",
          )}
        >
          <Share2 className="size-3.5" aria-hidden="true" />
          <span>Share</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-white">
            Share snippet
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Anyone with the link can view details, browse files, and copy code
            without signing in.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#0b0c0e]/80 p-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={cn(
                  "flex size-9 items-center justify-center rounded-lg border shrink-0",
                  isPublic
                    ? "bg-emerald-500/12 border-emerald-400/25 text-emerald-300"
                    : "bg-white/[0.04] border-white/[0.09] text-zinc-400",
                )}
              >
                {isPublic ? (
                  <Globe className="size-4" aria-hidden="true" />
                ) : (
                  <Lock className="size-4" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-white">
                  {isPublic ? "Public link is active" : "Private snippet"}
                </p>
                <p className="text-xs text-zinc-400 truncate">
                  {isPublic
                    ? "Read-only access for anyone with the link"
                    : "Only you can view this snippet"}
                </p>
              </div>
            </div>

            <Button
              type="button"
              size="sm"
              disabled={isUpdating}
              onClick={() => handleToggleShare(!isPublic)}
              className={cn(
                "h-9 shrink-0 px-3 text-xs font-medium gap-1.5",
                isPublic
                  ? "bg-white/[0.06] hover:bg-red-500/15 text-zinc-200 hover:text-red-200 border border-white/[0.1]"
                  : "bg-[#4f46e5] hover:bg-[#4338ca] text-white",
              )}
            >
              {isUpdating && (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              )}
              {isPublic ? "Disable" : "Enable link"}
            </Button>
          </div>

          {isPublic && shareUrl && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value={shareUrl}
                  aria-label="Share link"
                  onFocus={(e) => e.currentTarget.select()}
                  className="h-10 bg-[#0b0c0e]/90 border-white/[0.1] text-zinc-200 font-mono text-xs"
                />
                <Button
                  type="button"
                  onClick={handleCopyLink}
                  className="h-10 px-3.5 bg-[#4f46e5] hover:bg-[#4338ca] text-white gap-1.5 shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="size-4" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-4" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </Button>
              </div>

              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300 hover:text-indigo-200 transition-colors"
              >
                <span>Open shared view</span>
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
              className="h-10 border-white/[0.1] bg-transparent text-zinc-200 hover:bg-white/[0.06] hover:text-white"
            >
              Done
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
