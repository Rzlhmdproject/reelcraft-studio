"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AudioWaveform,
  BarChart3,
  CornerDownLeft,
  FolderKanban,
  Layers,
  PlayCircle,
  Search,
  Settings,
} from "lucide-react";

interface PaletteAction {
  id: string;
  label: string;
  group: "Navigasi" | "Proyek";
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  projects?: Array<{ id: string; title: string }>;
}

const STATIC_ACTIONS: PaletteAction[] = [
  { id: "nav-home", label: "Studio Overview", group: "Navigasi", href: "/", icon: BarChart3 },
  { id: "nav-projects", label: "Proyek Saya", group: "Navigasi", href: "/projects", icon: FolderKanban },
  { id: "nav-templates", label: "Template & Taste Kit", group: "Navigasi", href: "/templates", icon: Layers },
  { id: "nav-assets", label: "Aset & Audio", group: "Navigasi", href: "/assets", icon: AudioWaveform },
  { id: "nav-settings", label: "Pengaturan API & Render", group: "Navigasi", href: "/settings", icon: Settings },
];

export function CommandPalette({ open, onClose, projects = [] }: CommandPaletteProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const items = useMemo<PaletteAction[]>(() => {
    const projectItems: PaletteAction[] = projects.map((p) => ({
      id: `proj-${p.id}`,
      label: p.title,
      group: "Proyek",
      href: `/project/${p.id}`,
      icon: PlayCircle,
    }));
    const all = [...STATIC_ACTIONS, ...projectItems];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q)
    );
  }, [projects, query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setQuery("");
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const runItem = (item: PaletteAction | undefined) => {
    if (!item) return;
    onClose();
    router.push(item.href);
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-full max-w-[540px] rounded-2xl border border-white/[0.12] bg-[#24211e] p-0 text-[#f7f6f2] shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-[#a8a29e]" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIndex((prev) => Math.min(items.length - 1, prev + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex((prev) => Math.max(0, prev - 1));
            } else if (e.key === "Enter") {
              e.preventDefault();
              runItem(items[activeIndex]);
            }
          }}
          placeholder="Cari halaman atau proyek..."
          className="w-full bg-transparent text-sm text-[#f7f6f2] placeholder-[#a8a29e] outline-none"
        />
        <kbd className="rounded border border-white/10 bg-black/30 px-1.5 py-0.5 text-[10px] font-semibold text-[#a8a29e]">
          ESC
        </kbd>
      </div>

      <div className="max-h-[320px] overflow-y-auto p-2 thin-scroll">
        {items.length === 0 ? (
          <div className="px-3 py-8 text-center text-xs text-[#a8a29e]">
            Tidak ada hasil untuk &ldquo;{query}&rdquo;.
          </div>
        ) : (
          items.map((item, idx) => {
            const Icon = item.icon;
            const selected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => runItem(item)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                  selected ? "bg-[#cddc4b]/15 text-white" : "text-stone-300 hover:bg-white/[0.05]"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Icon className={`h-4 w-4 shrink-0 ${selected ? "text-[#cddc4b]" : "text-[#a8a29e]"}`} />
                  <span className="truncate text-sm font-medium">{item.label}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] font-semibold text-[#a8a29e]">{item.group}</span>
                  {selected && <CornerDownLeft className="h-3.5 w-3.5 text-[#cddc4b]" />}
                </div>
              </button>
            );
          })
        )}
      </div>
    </dialog>
  );
}
