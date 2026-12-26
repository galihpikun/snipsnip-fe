"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DialogAddSnippet } from "@/components/custom-components/modal/addSnippets";
import {
  LayoutGrid,
  Code2,
  Settings,
  Plus,
  HelpCircle,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import Cookies from "js-cookie";

const mainMenuItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutGrid },
  { name: "My Snippets", href: "/snippets", icon: Code2 },
];

const accountMenuItems = [
  { name: "Settings", href: "/settings", icon: Settings },
  { name: "Help", href: "/help", icon: HelpCircle },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleLogout = () => {
    Cookies.remove("token");
    router.push("/login");
  };

  const isRouteActive = (href: string) => {
    if (href === "/snippets") {
      return pathname === "/snippets" || pathname.startsWith("/snippets/");
    }
    return pathname === href;
  };

  return (
    <>
      {/* Mobile Header */}
      <header className="surface-glass-bar flex items-center justify-between px-4 h-16 md:hidden sticky top-0 z-40 shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2.5 min-h-[44px]">
          <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-500/15 border border-indigo-500/25 text-indigo-400">
            <Code2 className="size-4" aria-hidden="true" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-semibold text-sm text-white tracking-tight">
              SnipSnip
            </span>
            <span className="text-[11px] text-indigo-300 font-medium">
              Workspace
            </span>
          </div>
        </Link>
        <Button
          ref={triggerRef}
          type="button"
          variant="ghost"
          className="h-11 px-3 text-zinc-200 hover:bg-white/[0.06] hover:text-white gap-2"
          aria-label="Open navigation menu"
          aria-expanded={isOpen}
          aria-controls="workspace-sidebar"
          onClick={() => setIsOpen(true)}
        >
          <Menu className="size-5" aria-hidden="true" />
          <span className="text-sm font-medium">Menu</span>
        </Button>
      </header>

      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/65 backdrop-blur-xs z-40 md:hidden"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        id="workspace-sidebar"
        aria-label="Workspace navigation"
        className={cn(
          "fixed top-0 bottom-0 left-0 z-50 flex flex-col w-64 bg-[#101114] border-r border-white/[0.07] text-zinc-300 transition-transform duration-200 ease-out md:translate-x-0 md:sticky md:h-screen shrink-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-white/[0.07]">
          <Link
            href="/dashboard"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 group"
          >
            <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 transition-colors group-hover:bg-indigo-500/20">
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

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close navigation menu"
            className="md:hidden size-10 text-zinc-400 hover:text-white hover:bg-white/[0.06]"
            onClick={() => setIsOpen(false)}
          >
            <X className="size-5" aria-hidden="true" />
          </Button>
        </div>

        {/* Primary Action */}
        <div className="px-4 pt-5 pb-2">
          <DialogAddSnippet>
            <Button
              type="button"
              className="w-full h-11 bg-[#4f46e5] hover:bg-[#4338ca] text-white flex items-center justify-center gap-2 rounded-lg font-medium transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <Plus className="size-4" aria-hidden="true" />
              New snippet
            </Button>
          </DialogAddSnippet>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto">
          <div className="space-y-1">
            <p className="px-3 pb-1 text-xs font-medium text-zinc-400">
              Workspace
            </p>
            {mainMenuItems.map((item) => {
              const isActive = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-3 px-3 py-2.5 min-h-[44px] md:min-h-[40px] text-sm rounded-lg transition-colors group",
                    isActive
                      ? "bg-[#1a1b24] text-white font-semibold"
                      : "text-zinc-300 font-medium hover:bg-white/[0.04] hover:text-white",
                  )}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#6366f1]"
                    />
                  )}
                  <item.icon
                    className={cn(
                      "size-4 shrink-0 transition-colors",
                      isActive
                        ? "text-indigo-400"
                        : "text-zinc-400 group-hover:text-zinc-200",
                    )}
                    aria-hidden="true"
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>

          <div className="space-y-1">
            <p className="px-3 pb-1 text-xs font-medium text-zinc-400">
              Account
            </p>
            {accountMenuItems.map((item) => {
              const isActive = isRouteActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-3 px-3 py-2.5 min-h-[44px] md:min-h-[40px] text-sm rounded-lg transition-colors group",
                    isActive
                      ? "bg-[#1a1b24] text-white font-semibold"
                      : "text-zinc-300 font-medium hover:bg-white/[0.04] hover:text-white",
                  )}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-[#6366f1]"
                    />
                  )}
                  <item.icon
                    className={cn(
                      "size-4 shrink-0 transition-colors",
                      isActive
                        ? "text-indigo-400"
                        : "text-zinc-400 group-hover:text-zinc-200",
                    )}
                    aria-hidden="true"
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Footer Actions */}
        <div className="p-3 border-t border-white/[0.07]">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[44px] md:min-h-[40px] text-sm font-medium text-zinc-300 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors text-left"
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
