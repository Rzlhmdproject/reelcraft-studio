"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AudioWaveform,
  BarChart3,
  Bell,
  FolderKanban,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  PlayCircle,
  Settings,
} from "lucide-react";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  activeProjectId?: string;
}

const NAV_ITEMS = [
  { href: "/", label: "Studio Overview", icon: BarChart3 },
  { href: "/projects", label: "Proyek Saya", icon: FolderKanban },
  { href: "/templates", label: "Template & Taste", icon: Layers },
  { href: "/assets", label: "Aset & Audio", icon: AudioWaveform },
];

export function Sidebar({
  collapsed,
  onToggle,
  activeProjectId = "demo-atur-gaji",
}: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={`sticky top-0 flex h-screen shrink-0 flex-col justify-between border-r border-white/[0.06] bg-[#161514] py-4 transition-[width] duration-200 ease-[cubic-bezier(0.2,0,0,1)] ${
        collapsed ? "w-[72px] items-center" : "w-[228px] px-3"
      }`}
    >
      <div className={`flex flex-col gap-5 ${collapsed ? "items-center" : "w-full"}`}>
        <div className={`flex items-center ${collapsed ? "justify-center" : "justify-between px-1"}`}>
          <Link
            href="/"
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] rounded-xl"
            aria-label="ReelCraft Studio"
          >
            <div className="flex h-9 w-9 shrink-0 items-end justify-center gap-[3px] rounded-xl border border-white/10 bg-[#272421] px-2 pb-2.5">
              <span className="h-2.5 w-[3px] rounded-full bg-[#f97316]" />
              <span className="h-4 w-[3px] rounded-full bg-[#fb923c]" />
              <span className="h-3 w-[3px] rounded-full bg-[#cddc4b]" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-sm font-bold tracking-tight text-[#f7f6f2]">
                  ReelCraft
                </div>
                <div className="truncate text-[10px] font-medium text-[#a8a29e]">Studio v1.0</div>
              </div>
            )}
          </Link>

          {!collapsed && (
            <button
              type="button"
              onClick={onToggle}
              title="Lipat sidebar"
              aria-label="Lipat sidebar"
              className="rounded-lg p-1.5 text-[#a8a29e] transition hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav
          aria-label="Navigasi utama"
          className={`flex flex-col gap-1.5 ${collapsed ? "items-center" : "w-full"}`}
        >
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                aria-current={active ? "page" : undefined}
                className={`group flex h-10 items-center rounded-xl border transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                  collapsed ? "w-10 justify-center" : "w-full gap-3 px-3"
                } ${
                  active
                    ? "border-white/[0.14] bg-white/[0.10] text-white"
                    : "border-transparent text-[#a8a29e] hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {!collapsed && <span className="truncate text-[13px] font-semibold">{label}</span>}
              </Link>
            );
          })}

          <Link
            href={`/project/${activeProjectId}`}
            title={collapsed ? "Editor 9:16" : undefined}
            aria-current={pathname.startsWith("/project/") ? "page" : undefined}
            className={`group flex h-10 items-center rounded-xl border transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
              collapsed ? "w-10 justify-center" : "w-full gap-3 px-3"
            } ${
              pathname.startsWith("/project/")
                ? "border-[#cddc4b]/40 bg-[#cddc4b]/12 text-[#cddc4b]"
                : "border-transparent text-[#a8a29e] hover:bg-white/[0.06] hover:text-white"
            }`}
          >
            <PlayCircle className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span className="truncate text-[13px] font-semibold">Editor 9:16</span>}
          </Link>
        </nav>
      </div>

      <div className={`flex flex-col gap-1.5 ${collapsed ? "items-center" : "w-full"}`}>
        {collapsed && (
          <button
            type="button"
            onClick={onToggle}
            title="Lebarkan sidebar"
            aria-label="Lebarkan sidebar"
            className="mb-1 flex h-10 w-10 items-center justify-center rounded-xl text-[#a8a29e] transition hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
          >
            <PanelLeftOpen className="h-[18px] w-[18px]" />
          </button>
        )}

        <button
          type="button"
          title="Status render"
          aria-label="Status render"
          className={`relative flex h-10 items-center rounded-xl text-[#a8a29e] transition hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
            collapsed ? "w-10 justify-center" : "w-full gap-3 px-3"
          }`}
        >
          <Bell className="h-[18px] w-[18px] shrink-0" />
          <span
            className={`h-2 w-2 rounded-full bg-[#f97316] ${collapsed ? "absolute right-2 top-2" : "ml-auto"}`}
          />
          {!collapsed && <span className="text-[13px] font-semibold">Notifikasi</span>}
        </button>

        <Link
          href="/settings"
          title={collapsed ? "Pengaturan API & Render" : undefined}
          aria-current={pathname.startsWith("/settings") ? "page" : undefined}
          className={`flex h-10 items-center rounded-xl border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
            collapsed ? "w-10 justify-center" : "w-full gap-3 px-3"
          } ${
            pathname.startsWith("/settings")
              ? "border-white/[0.14] bg-white/[0.10] text-white"
              : "border-transparent text-[#a8a29e] hover:bg-white/[0.06] hover:text-white"
          }`}
        >
          <Settings className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span className="truncate text-[13px] font-semibold">Pengaturan</span>}
        </Link>
      </div>
    </aside>
  );
}
