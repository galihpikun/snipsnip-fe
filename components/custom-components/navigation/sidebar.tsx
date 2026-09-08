"use client";

import { useState } from "react";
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

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  // Menu Utama (Bagian Atas)
  const mainMenuItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutGrid },
    { name: "My Snippets", href: "/snippets", icon: Code2 },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  const handleLogout = () => {
    Cookies.remove("token");
    router.push("/login");
  };

  return (
    <>
      {/* --- HEADER MOBILE (Hanya muncul di layar hp < md) --- */}
      <div className="flex items-center justify-between p-4 bg-[#121316] text-white border-b border-zinc-800 md:hidden sticky top-0 z-40">
        <div className="flex flex-col">
          <span className="font-bold text-md text-[#6366f1]">SnipSnip</span>
          <span className="text-[10px] text-zinc-400 tracking-wider font-semibold">DEVELOPER WORKSPACE</span>
        </div>
        <Button variant="ghost" size="icon" className="text-white hover:bg-zinc-800" onClick={() => setIsOpen(true)}>
          <Menu className="h-6 w-6" />
        </Button>
      </div>

      {/* --- OVERLAY MOBILE --- */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* --- UTAMA: CONTAINER SIDEBAR (Warna dasar gelap sesuai gambar) --- */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-50 flex flex-col w-64 bg-[#121316] border-r border-zinc-800 text-zinc-300 transition-transform duration-300 md:translate-x-0 md:sticky md:h-screen",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header Aplikasi */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-900">
          <div className="flex flex-col">
            <span className="font-bold text-lg text-white tracking-wide">SnipSnip</span>
            <span className="text-[10px] text-[#818cf8] tracking-wider font-bold mt-0.5">DEVELOPER WORKSPACE</span>
          </div>
          {/* Tombol Close Mobile */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden text-zinc-400 hover:text-white hover:bg-zinc-800" 
            onClick={() => setIsOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* List Menu Atas */}
        <nav className="flex-1 px-3 py-6 space-y-1">
          {mainMenuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-all relative group",
                  isActive
                    ? "bg-[#1e1f24] text-white font-semibold border-l-2 border-[#6366f1] rounded-l-none pl-[14px]"
                    : "hover:bg-[#16171b] hover:text-white"
                )}
              >
                <item.icon className={cn("h-4 w-4", isActive ? "text-[#6366f1]" : "text-zinc-400 group-hover:text-zinc-200")} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* --- SECTION BAWAH (Tombol & Menu Bawah) --- */}
        <div className="p-4 space-y-4 border-t border-zinc-900">
          {/* Tombol + New Snippet Ungu */}
          <DialogAddSnippet>
            <Button 
              className="w-full bg-[#6366f1] hover:bg-[#4f46e5] text-white flex items-center justify-center gap-2 py-5 rounded-xl font-medium shadow-lg shadow-indigo-500/10 cursor-pointer"
              onClick={() => setIsOpen(false)}
            >
              <Plus className="h-4 w-4" />
              New Snippet
            </Button>
          </DialogAddSnippet>

          {/* Menu Help & Logout */}
          <div className="space-y-1 pt-2">
            <Link
              href="/help"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-bold tracking-wider text-zinc-400 hover:text-white rounded-md transition-colors uppercase"
            >
              <HelpCircle className="h-4 w-4 text-zinc-400" />
              Help
            </Link>
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold tracking-wider text-zinc-400 hover:text-red-400 rounded-md transition-colors uppercase text-left"
            >
              <LogOut className="h-4 w-4 text-zinc-400" />
              Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}