"use client";

import React, { useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Volume2 } from "lucide-react";
import type { Scene, SfxType } from "@/types/storyboard";

interface TimelineDockProps {
  scenes: Scene[];
  activeSceneId: string;
  playheadSec: number;
  totalDurationSec: number;
  onSelectScene: (id: string, jumpToSec: number) => void;
  onSeek: (sec: number) => void;
  onPreviewSfx?: (type: SfxType) => void;
}

const SFX_BADGE_STYLE: Record<string, string> = {
  pop: "bg-[#fde047] text-[#141312]",
  click: "bg-[#38bdf8] text-[#082f49]",
  whoosh: "bg-[#f97316] text-white",
  chime: "bg-[#22c55e] text-[#052e16]",
};

export function TimelineDock({
  scenes,
  activeSceneId,
  playheadSec,
  totalDurationSec,
  onSelectScene,
  onSeek,
  onPreviewSfx,
}: TimelineDockProps) {
  const [collapsed, setCollapsed] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const safeTotal = Math.max(1, totalDurationSec);

  const layout = useMemo(() => {
    let cursor = 0;
    return scenes.map((sc) => {
      const start = cursor;
      const end = cursor + sc.duration_sec;
      cursor = end;
      return { scene: sc, start, end, widthPct: (sc.duration_sec / safeTotal) * 100 };
    });
  }, [scenes, safeTotal]);

  const scrubFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    onSeek(ratio * safeTotal);
  };

  const playheadPct = Math.min(100, Math.max(0, (playheadSec / safeTotal) * 100));
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <section aria-label="Multi-track timeline" className="shrink-0 border-t border-white/[0.08] bg-[#1b1917] text-[#f7f6f2]">
      <div className="flex h-9 items-center justify-between border-b border-white/[0.06] px-4">
        <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-wider text-[#a8a29e]">
          <span>Timeline Multi-Track</span>
          <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-[#cddc4b] tab-nums">
            {playheadSec.toFixed(1)}s / {safeTotal.toFixed(1)}s
          </span>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-[#a8a29e] transition hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
        >
          <span>{collapsed ? "Tampilkan" : "Lipat"}</span>
          {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {!collapsed && (
        <div className="overflow-x-auto px-4 pb-3 pt-2 thin-scroll">
          <div className="min-w-[680px]">
            <div className="mb-1.5 flex items-center pl-[74px] pr-2">
              <div className="relative flex w-full justify-between text-[10px] font-semibold text-[#a8a29e] tab-nums">
                {ticks.map((frac) => (
                  <span key={frac}>{(frac * safeTotal).toFixed(0)}s</span>
                ))}
              </div>
            </div>

            <div className="relative space-y-1.5">
              <div ref={trackRef} onClick={(e) => scrubFromClientX(e.clientX)} className="relative cursor-ew-resize pl-[74px] pr-2">
                <div
                  className="pointer-events-none absolute -top-1 bottom-0 z-20 w-[2px] rounded-full bg-[#cddc4b]"
                  style={{ left: `calc(74px + (100% - 82px) * ${playheadPct / 100})` }}
                >
                  <div className="-ml-[4px] -mt-[3px] h-2.5 w-2.5 rounded-full bg-[#cddc4b] shadow" />
                </div>

                <div className="mb-1.5 flex h-8 items-center">
                  <span className="absolute left-0 w-[64px] text-[10px] font-bold text-[#a8a29e]">Scenes</span>
                  <div className="flex h-full w-full gap-1">
                    {layout.map(({ scene, start, widthPct }) => {
                      const active = scene.id === activeSceneId;
                      return (
                        <button
                          key={scene.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectScene(scene.id, start);
                          }}
                          style={{ width: `${Math.max(4, widthPct)}%` }}
                          className={`truncate rounded-lg border px-2 text-left text-[10px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                            active
                              ? "border-[#cddc4b] bg-[#cddc4b]/20 text-[#f7f6f2]"
                              : "border-white/[0.08] bg-[#2b2825] text-[#a8a29e] hover:border-white/20 hover:text-white"
                          }`}
                        >
                          {scene.chapter}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mb-1.5 flex h-6 items-center">
                  <span className="absolute left-0 w-[64px] text-[10px] font-bold text-[#a8a29e]">Captions</span>
                  <div className="flex h-full w-full gap-1">
                    {layout.map(({ scene, widthPct }) => (
                      <div
                        key={`cap-${scene.id}`}
                        style={{ width: `${Math.max(4, widthPct)}%` }}
                        className="flex h-full items-center overflow-hidden rounded-md border border-white/[0.06] bg-white/[0.04] px-1.5 text-[9.5px] font-medium text-stone-300"
                      >
                        <span className="truncate">{scene.caption_chunks[0] ?? scene.voiceover_text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex h-6 items-center">
                  <span className="absolute left-0 flex w-[64px] items-center gap-1 text-[10px] font-bold text-[#a8a29e]">
                    <Volume2 className="h-3 w-3" />
                    SFX
                  </span>
                  <div className="relative h-full w-full rounded-md border border-white/[0.06] bg-black/25">
                    {layout.flatMap(({ scene, start }) =>
                      scene.sfx_events.map((ev, idx) => {
                        const rawPct = ((start + ev.offset_sec) / safeTotal) * 100;
                        const clampedPct = Math.min(94, Math.max(2, rawPct));
                        return (
                          <button
                            key={`${scene.id}-sfx-${idx}`}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onPreviewSfx?.(ev.type);
                            }}
                            style={{ left: `${clampedPct}%` }}
                            title={`${ev.type} @ ${(start + ev.offset_sec).toFixed(1)}s`}
                            className={`absolute top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-[8.5px] font-black uppercase shadow transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                              SFX_BADGE_STYLE[ev.type] ?? "bg-stone-600 text-white"
                            }`}
                          >
                            {ev.type}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
