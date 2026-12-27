"use client";

import React, { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { Pause, Play, Repeat, Scan, SkipBack, SkipForward } from "lucide-react";
import type { Scene, StoryboardProject } from "@/types/storyboard";
import { formatTimecode } from "@/types/storyboard";

interface StagePreview916Props {
  project: StoryboardProject;
  activeScene: Scene;
  playheadSec: number;
  totalDurationSec: number;
  isPlaying: boolean;
  playbackRate: 0.5 | 1 | 1.5;
  loop: boolean;
  safeZoneOn: boolean;
  onTogglePlay: () => void;
  onSeek: (sec: number) => void;
  onRateChange: (rate: 0.5 | 1 | 1.5) => void;
  onToggleLoop: () => void;
  onToggleSafeZone: () => void;
}

const POSE_SRC: Record<string, string> = {
  idle_closed: "/presenter/idle_closed.png",
  talk_open: "/presenter/talk_open.png",
  point_up: "/presenter/point_up.png",
  thumbs_up_cta: "/presenter/thumbs_up_cta.png",
};

export function StagePreview916({
  project,
  activeScene,
  playheadSec,
  totalDurationSec,
  isPlaying,
  playbackRate,
  loop,
  safeZoneOn,
  onTogglePlay,
  onSeek,
  onRateChange,
  onToggleLoop,
  onToggleSafeZone,
}: StagePreview916Props) {
  const cameraRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const sceneStart = useMemo(() => {
    let cursor = 0;
    for (const sc of project.scenes) {
      if (sc.id === activeScene.id) return cursor;
      cursor += sc.duration_sec;
    }
    return 0;
  }, [project.scenes, activeScene.id]);

  const sceneDur = Math.max(0.5, activeScene.duration_sec);
  const localProgress = Math.min(1, Math.max(0, (playheadSec - sceneStart) / sceneDur));

  // Timeline GSAP paused per scene aktif; di-scrub via .progress() dari playhead global.
  useEffect(() => {
    if (!cameraRef.current || !cardRef.current) return;
    tlRef.current?.kill();

    const tl = gsap.timeline({ paused: true });
    const move = activeScene.camera_move;

    if (move === "hero_push_in") {
      tl.fromTo(
        cameraRef.current,
        { scale: 1.0, x: 0, y: 0 },
        { scale: 1.06, x: 0, y: -4, duration: sceneDur, ease: "power1.inOut" },
        0
      );
    } else if (move === "pull_out_reveal") {
      tl.fromTo(
        cameraRef.current,
        { scale: 1.07, x: 0, y: -4 },
        { scale: 1.0, x: 0, y: 0, duration: sceneDur, ease: "power2.out" },
        0
      );
    } else if (move === "whip_pan_cut") {
      tl.fromTo(
        cameraRef.current,
        { x: 24, scale: 1.02 },
        { x: 0, scale: 1.02, duration: 0.35, ease: "power3.out" },
        0
      );
    } else if (move === "rack_focus_dof") {
      tl.fromTo(
        cameraRef.current,
        { filter: `blur(${project.polish.dof_blur_px}px)` },
        { filter: "blur(0px)", duration: sceneDur * 0.4, ease: "power2.out" },
        0
      );
    } else {
      // subtle_drift
      tl.fromTo(
        cameraRef.current,
        { scale: 1.01, x: -3 },
        { scale: 1.03, x: 3, duration: sceneDur, ease: "none" },
        0
      );
    }

    tl.fromTo(cardRef.current, { y: 14, opacity: 0.85 }, { y: 0, opacity: 1, duration: 0.42, ease: "power3.out" }, 0);

    tlRef.current = tl;
    return () => {
      tl.kill();
    };
  }, [activeScene.id, activeScene.camera_move, sceneDur, project.polish.dof_blur_px]);

  useEffect(() => {
    tlRef.current?.progress(localProgress);
  }, [localProgress]);

  const chunks = activeScene.caption_chunks.length
    ? activeScene.caption_chunks
    : [activeScene.voiceover_text.split(" ").slice(0, 4).join(" ")];
  const chunkIdx = Math.min(chunks.length - 1, Math.floor(localProgress * chunks.length));
  const activeWords = (chunks[chunkIdx] || "").split(/\s+/).filter(Boolean);
  const wordIdx = Math.min(
    Math.max(0, activeWords.length - 1),
    Math.floor(((localProgress * chunks.length) % 1) * activeWords.length)
  );

  const accent = project.theme_tokens.accent_primary;
  const highlight = project.theme_tokens.highlight;
  const poseSrc = POSE_SRC[activeScene.presenter_pose] ?? POSE_SRC.idle_closed;
  const isOffice = activeScene.background_mode === "warm_sunlit_office";

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 bg-[#181614] p-5">
      <div
        className="relative aspect-[9/16] w-full max-w-[300px] overflow-hidden rounded-[28px] border-[5px] border-black shadow-[0_28px_64px_-14px_rgba(0,0,0,0.75)] sm:max-w-[320px]"
        style={{
          background: isOffice
            ? "linear-gradient(180deg, #F7F3EC 0%, #EAE2D3 100%)"
            : "linear-gradient(180deg, #F1F5F9 0%, #E2E8F0 100%)",
        }}
      >
        <div ref={cameraRef} className="absolute inset-0 origin-[50%_45%] will-change-transform">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: isOffice
                ? "radial-gradient(circle at 80% 18%, rgba(251, 191, 36, 0.28) 0%, transparent 55%)"
                : "radial-gradient(circle at 20% 20%, rgba(37, 99, 235, 0.14) 0%, transparent 50%)",
            }}
          />
          {!isOffice && (
            <div
              className="pointer-events-none absolute inset-0 opacity-35"
              style={{
                backgroundImage: "radial-gradient(rgba(100,116,139,0.28) 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            />
          )}
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 flex h-[62%] items-end justify-center">
            <img
              src={poseSrc}
              alt="Bang Zalo 3D Voxel Presenter"
              className="max-h-full w-auto object-contain drop-shadow-[0_14px_26px_rgba(15,23,42,0.22)]"
            />
          </div>
        </div>

        <div className="absolute left-3 right-3 top-4 z-20 flex justify-center">
          <div className="flex max-w-full items-center gap-2 rounded-full border border-slate-200/80 bg-white/95 px-3 py-1.5 shadow-sm">
            <span className="truncate text-[10.5px] font-bold text-[#0F172A]">{activeScene.title}</span>
            <span
              className="shrink-0 rounded-full px-2 py-0.5 text-[8.5px] font-black uppercase text-[#0F172A]"
              style={{ backgroundColor: highlight }}
            >
              {activeScene.chapter}
            </span>
          </div>
        </div>

        <div ref={cardRef} className="absolute left-3.5 right-3.5 top-14 z-20">
          {activeScene.ui_component === "comparison_tiles" && (
            <div className="grid grid-cols-2 gap-2">
              {activeScene.ui_items.slice(0, 4).map((item, i) => (
                <div key={`${item}-${i}`} className="rounded-xl border border-slate-200/90 bg-white/95 p-2.5 text-center shadow-md">
                  <span
                    className={`mx-auto mb-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-black text-white ${
                      i === 0 ? "bg-[#EF4444]" : "bg-[#16A34A]"
                    }`}
                  >
                    {i === 0 ? "✕" : "✓"}
                  </span>
                  <div className="text-[10px] font-bold leading-tight text-[#0F172A]">{item}</div>
                </div>
              ))}
            </div>
          )}

          {activeScene.ui_component === "progressive_checklist" && (
            <div className="space-y-1.5 rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-lg">
              {activeScene.ui_items.slice(0, 4).map((item, i) => {
                const done = localProgress >= (i / 4) * 0.75;
                return (
                  <div key={`${item}-${i}`} className="flex items-center justify-between gap-2 rounded-lg bg-[#F8FAFC] px-2.5 py-1.5">
                    <span className="truncate text-[10.5px] font-semibold text-[#0F172A]">{item}</span>
                    <span
                      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-black text-white transition"
                      style={{ backgroundColor: done ? accent : "#CBD5E1" }}
                    >
                      {done ? "✓" : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {activeScene.ui_component === "macos_mockup" && (
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-lg">
              <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-100/90 px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-400" />
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="ml-auto truncate text-[9px] font-semibold text-slate-500">{activeScene.title}</span>
              </div>
              <div className="space-y-2 p-3">
                <div className="text-[11px] font-extrabold text-[#0F172A]">{activeScene.title}</div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full transition-all duration-150"
                    style={{ width: `${Math.round(Math.min(100, localProgress * 115))}%`, backgroundColor: accent }}
                  />
                </div>
                {activeScene.ui_items.slice(0, 2).map((item, i) => (
                  <div key={`${item}-${i}`} className="truncate text-[9.5px] font-medium text-slate-600">
                    - {item}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeScene.ui_component === "summary_badge" && (
            <div className="rounded-2xl border-2 bg-white/95 p-3.5 text-center shadow-lg" style={{ borderColor: accent }}>
              <div className="mb-1 text-[9px] font-bold uppercase tracking-wider text-slate-500">Ringkasan Cepat</div>
              <div className="rounded-xl border border-slate-900 px-3 py-1.5 text-sm font-black text-[#0F172A]" style={{ backgroundColor: highlight }}>
                {activeScene.title}
              </div>
            </div>
          )}
        </div>

        <div className="absolute bottom-12 left-3 right-3 z-20 flex justify-center">
          <div className="max-w-full rounded-full border border-slate-200/80 bg-white/95 px-3 py-1.5 text-center text-[12px] font-extrabold leading-snug text-[#0F172A] shadow-md">
            {activeWords.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="mx-0.5 inline-block rounded-md px-1 py-0.5"
                style={{ backgroundColor: idx === wordIdx ? highlight : "transparent" }}
              >
                {word}
              </span>
            ))}
          </div>
        </div>

        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background: `radial-gradient(circle at 50% 45%, transparent 56%, rgba(15,23,42,${Math.min(0.18, project.polish.vignette_pct / 100)}) 100%)`,
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 z-20 mix-blend-multiply"
          style={{
            opacity: Math.min(0.08, project.polish.film_grain_pct / 100),
            backgroundImage: "radial-gradient(rgba(15,23,42,0.7) 0.75px, transparent 0)",
            backgroundSize: "3px 3px",
          }}
        />

        {safeZoneOn && (
          <div className="pointer-events-none absolute inset-0 z-30">
            <div className="absolute inset-x-0 top-0 h-[14%] border-b border-dashed border-[#f97316] bg-[#f97316]/12" />
            <div className="absolute inset-x-0 bottom-0 h-[18%] border-t border-dashed border-[#f97316] bg-[#f97316]/12" />
            <div className="absolute bottom-[18%] right-0 top-[14%] w-[15%] border-l border-dashed border-[#f97316] bg-[#f97316]/10" />
            <span className="absolute left-2.5 top-2 rounded bg-[#161514]/85 px-1.5 py-0.5 text-[9px] font-bold text-[#fdba74]">
              SAFE ZONE 9:16
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-[#2b2825] px-3 py-2 shadow-lg">
        <button
          type="button"
          onClick={() => onSeek(0)}
          title="Ke awal"
          aria-label="Ke awal"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-300 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
        >
          <SkipBack className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          title="Putar / Jeda (Space)"
          aria-label={isPlaying ? "Jeda" : "Putar"}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#151413] shadow transition hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
        </button>

        <button
          type="button"
          onClick={() => onSeek(totalDurationSec)}
          title="Ke akhir"
          aria-label="Ke akhir"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-300 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
        >
          <SkipForward className="h-3.5 w-3.5" />
        </button>

        <span className="mx-1 h-4 w-px bg-white/10" />

        <div className="min-w-[92px] text-center text-xs font-bold text-[#f7f6f2] tab-nums">
          {formatTimecode(playheadSec)} <span className="font-normal text-[#a8a29e]">/ {formatTimecode(totalDurationSec)}</span>
        </div>

        <span className="mx-1 h-4 w-px bg-white/10" />

        <div className="flex items-center gap-0.5 rounded-lg border border-white/[0.08] bg-black/25 p-0.5">
          {([0.5, 1, 1.5] as const).map((rate) => (
            <button
              key={rate}
              type="button"
              onClick={() => onRateChange(rate)}
              className={`rounded-md px-2 py-1 text-[10px] font-bold transition tab-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                playbackRate === rate ? "bg-[#cddc4b] text-[#141312]" : "text-stone-400 hover:text-white"
              }`}
            >
              {rate}x
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleLoop}
          aria-pressed={loop}
          title="Loop"
          aria-label="Toggle loop"
          className={`flex h-8 w-8 items-center justify-center rounded-lg border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
            loop ? "border-[#cddc4b]/50 bg-[#cddc4b]/15 text-[#cddc4b]" : "border-transparent text-stone-400 hover:bg-white/[0.08] hover:text-white"
          }`}
        >
          <Repeat className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleSafeZone}
          aria-pressed={safeZoneOn}
          title="Safe Zone 9:16"
          aria-label="Toggle safe zone"
          className={`flex h-8 w-8 items-center justify-center rounded-lg border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
            safeZoneOn ? "border-[#f97316]/50 bg-[#f97316]/15 text-[#fdba74]" : "border-transparent text-stone-400 hover:bg-white/[0.08] hover:text-white"
          }`}
        >
          <Scan className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
