"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Download, Redo2, Scan, Search, Undo2 } from "lucide-react";

interface TopBarProps {
  mode: "page" | "editor";
  title: string;
  onTitleChange?: (next: string) => void;
  savedLabel?: string;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  safeZoneOn?: boolean;
  onToggleSafeZone?: () => void;
  onOpenExport?: () => void;
  onOpenCommandPalette: () => void;
}

export function TopBar({
  mode,
  title,
  onTitleChange,
  savedLabel = "Tersimpan otomatis",
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  safeZoneOn = false,
  onToggleSafeZone,
  onOpenExport,
  onOpenCommandPalette,
}: TopBarProps) {
  const [draftTitle, setDraftTitle] = useState(title);
  const [editing, setEditing] = useState(false);

  useEffect(() => setDraftTitle(title), [title]);

  const commitTitle = () => {
    setEditing(false);
    const cleaned = draftTitle.trim();
    if (cleaned && cleaned !== title && onTitleChange) onTitleChange(cleaned);
    else setDraftTitle(title);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/[0.06] bg-[#201e1c]/95 px-5 backdrop-blur-md sm:px-7">
      <div className="flex min-w-0 items-center gap-3">
        {mode === "editor" && (
          <Link
            href="/projects"
            title="Kembali ke Proyek Saya"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-[#a8a29e] transition hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
        )}

        {mode === "editor" && editing ? (
          <input
            autoFocus
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitTitle();
              if (e.key === "Escape") {
                setDraftTitle(title);
                setEditing(false);
              }
            }}
            className="w-full max-w-[340px] rounded-lg border border-[#cddc4b]/60 bg-[#2b2825] px-2.5 py-1 text-base font-bold text-[#f7f6f2] outline-none"
          />
        ) : (
          <button
            type="button"
            disabled={mode !== "editor" || !onTitleChange}
            onClick={() => mode === "editor" && setEditing(true)}
            className={`truncate text-left font-bold tracking-tight text-[#f7f6f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
              mode === "editor" ? "rounded-md px-1 text-base hover:bg-white/[0.06]" : "cursor-default text-xl sm:text-2xl"
            }`}
          >
            {title}
          </button>
        )}

        {mode === "page" && (
          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-stone-300 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#cddc4b]" />
            ReelCraft v1.0
          </span>
        )}

        {mode === "editor" && (
          <span className="hidden items-center gap-1.5 rounded-full border border-[#22c55e]/20 bg-[#22c55e]/10 px-2.5 py-1 text-[11px] font-semibold text-[#86efac] md:inline-flex tabular-nums">
            <span className="h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
            {savedLabel}
          </span>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {mode === "editor" && (
          <>
            <div className="hidden items-center gap-1 sm:flex">
              <button
                type="button"
                disabled={!canUndo}
                onClick={onUndo}
                title="Undo (⌘Z)"
                aria-label="Undo"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-stone-300 transition hover:bg-white/[0.10] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Undo2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={!canRedo}
                onClick={onRedo}
                title="Redo (⌘⇧Z)"
                aria-label="Redo"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-stone-300 transition hover:bg-white/[0.10] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Redo2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleSafeZone}
              aria-pressed={safeZoneOn}
              className={`flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                safeZoneOn
                  ? "border-[#f97316]/50 bg-[#f97316]/15 text-[#fdba74]"
                  : "border-white/[0.08] bg-white/[0.04] text-stone-300 hover:bg-white/[0.09] hover:text-white"
              }`}
            >
              <Scan className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Safe Zone</span>
            </button>

            <button
              type="button"
              onClick={onOpenExport}
              className="flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-extrabold text-[#151413] shadow-lg transition hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export &amp; Render</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onOpenCommandPalette}
          title="Cari perintah & proyek (⌘K)"
          aria-label="Buka command palette"
          className="flex h-9 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.05] px-2.5 text-stone-300 transition hover:bg-white/[0.10] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
        >
          <Search className="h-4 w-4" />
          <kbd className="hidden rounded border border-white/10 bg-black/30 px-1.5 py-0.5 text-[10px] font-semibold text-stone-400 sm:inline">
            ⌘K
          </kbd>
        </button>

        <div
          className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-white/20 bg-[#2b2825]"
          title="Rizal Hamdi"
        >
          <img
            src="/presenter/idle_closed.png"
            alt="Bang Zalo Presenter"
            className="h-full w-full object-cover object-top"
          />
        </div>
      </div>
    </header>
  );
}
