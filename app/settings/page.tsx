"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import useSWR from "swr";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { Sidebar } from "@/components/custom-components/navigation/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { API_URL } from "@/lib/api";
import { AlertCircle, Loader2, LogOut, RefreshCw, Save } from "lucide-react";

interface UserData {
  id: number;
  username: string;
  email: string;
  bio: string | null;
}

class FetchError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const fetcher = async (url: string) => {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${Cookies.get("token")}`,
    },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new FetchError(
      result.message || "Failed to load profile.",
      response.status,
    );
  }
  return result.data;
};

function getInitials(name: string) {
  const cleaned = name.trim();
  if (!cleaned) return "SN";
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

export default function SettingsPage() {
  const router = useRouter();
  const {
    data: user,
    error,
    isLoading,
    mutate,
  } = useSWR<UserData>(`${API_URL}/api/auth/get-me`, fetcher);

  const [draft, setDraft] = useState<{
    username?: string;
    email?: string;
    bio?: string;
  }>({});
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const username = draft.username ?? user?.username ?? "";
  const email = draft.email ?? user?.email ?? "";
  const bio = draft.bio ?? user?.bio ?? "";

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!username.trim() || !email.trim() || !bio.trim()) {
      setFormError(
        "Fill in your username, email, and a short bio to save changes.",
      );
      return;
    }

    setIsSaving(true);
    setFormError("");
    try {
      const response = await fetch(`${API_URL}/api/auth/update-me`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim(),
          bio: bio.trim(),
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setFormError(result.message || "Could not update profile.");
        return;
      }

      toast.success("Profile updated");
      setDraft({});
      mutate();
    } catch {
      setFormError("Network error. Check your connection and try again.");
    } finally {
      setIsSaving(false);
    }
  }

  function handleLogout() {
    Cookies.remove("token");
    router.push("/login");
  }

  return (
    <div className="bg-[#0b0c0e] min-h-screen flex flex-col md:flex-row w-full text-zinc-100 overflow-x-clip">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="surface-glass-bar sticky top-16 md:top-0 z-30">
          <div className="mx-auto max-w-4xl px-5 sm:px-8 py-4 sm:py-5">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
              Settings
            </h1>
            <p className="text-sm text-zinc-400 mt-0.5">
              Update your profile details and manage your session.
            </p>
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-4xl px-5 sm:px-8 py-7 sm:py-9 space-y-6">
          {isLoading ? (
            <div className="space-y-6" role="status">
              <span className="sr-only">Loading account settings</span>
              <div className="surface-panel rounded-2xl h-80 animate-pulse" />
              <div className="surface-panel rounded-2xl h-28 animate-pulse" />
            </div>
          ) : error ? (
            <div
              role="alert"
              className="surface-panel rounded-2xl p-8 text-center space-y-4 max-w-lg mx-auto"
            >
              <div className="inline-flex p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300">
                <AlertCircle className="size-6" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-lg font-semibold text-white">
                  Could not load profile
                </h2>
                <p className="text-sm text-zinc-400">
                  {error instanceof FetchError && error.status === 401
                    ? "Your session expired. Sign in again to edit your profile."
                    : error.message || "Please try again."}
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-1">
                {error instanceof FetchError && error.status === 401 ? (
                  <Button
                    asChild
                    className="h-10 bg-[#4f46e5] hover:bg-[#4338ca] text-white"
                  >
                    <Link href="/login">Sign in</Link>
                  </Button>
                ) : (
                  <Button
                    type="button"
                    onClick={() => mutate()}
                    className="h-10 bg-[#4f46e5] hover:bg-[#4338ca] text-white gap-2"
                  >
                    <RefreshCw className="size-4" aria-hidden="true" />
                    Try again
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <>
              <section className="surface-panel rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-4 pb-6 border-b border-white/[0.07]">
                  <div
                    aria-hidden="true"
                    className="flex size-14 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-400/25 text-indigo-300 font-semibold text-lg shrink-0"
                  >
                    {getInitials(username || user?.username || "")}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-white truncate">
                      {user?.username || "Your profile"}
                    </h2>
                    <p className="text-sm text-zinc-400 truncate">
                      {user?.email}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="settings-username" className="text-zinc-200">
                        Username
                      </Label>
                      <Input
                        id="settings-username"
                        value={username}
                        onChange={(e) => {
                          setFormError("");
                          setDraft((prev) => ({
                            ...prev,
                            username: e.target.value,
                          }));
                        }}
                        placeholder="Your username"
                        className="h-11 bg-[#0b0c0e] border-white/[0.1] text-zinc-100 placeholder:text-zinc-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/30"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="settings-email" className="text-zinc-200">
                        Email
                      </Label>
                      <Input
                        id="settings-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setFormError("");
                          setDraft((prev) => ({
                            ...prev,
                            email: e.target.value,
                          }));
                        }}
                        placeholder="you@example.com"
                        className="h-11 bg-[#0b0c0e] border-white/[0.1] text-zinc-100 placeholder:text-zinc-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/30"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="settings-bio" className="text-zinc-200">
                      Bio
                    </Label>
                    <Textarea
                      id="settings-bio"
                      rows={3}
                      value={bio}
                      onChange={(e) => {
                        setFormError("");
                        setDraft((prev) => ({
                          ...prev,
                          bio: e.target.value,
                        }));
                      }}
                      placeholder="Short note about what you build"
                      className="bg-[#0b0c0e] border-white/[0.1] text-zinc-100 placeholder:text-zinc-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/30 resize-none"
                      required
                    />
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="text-sm text-red-300 bg-red-500/10 border border-red-500/25 rounded-lg px-3 py-2"
                    >
                      {formError}
                    </p>
                  )}

                  <div className="flex justify-end pt-1">
                    <Button
                      type="submit"
                      disabled={isSaving}
                      className="h-10 px-5 bg-[#4f46e5] hover:bg-[#4338ca] text-white gap-2"
                    >
                      {isSaving ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Save className="size-4" aria-hidden="true" />
                      )}
                      Save profile
                    </Button>
                  </div>
                </form>
              </section>

              <section className="surface-panel rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-white">Session</h2>
                  <p className="text-sm text-zinc-400">
                    Sign out of SnipSnip on this browser.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleLogout}
                  className="h-10 border-red-500/30 bg-red-500/10 text-red-200 hover:bg-red-500/20 hover:text-white gap-2 shrink-0"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Sign out
                </Button>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
