"use client";

import React from "react";
import { Plus, Sparkles, Trash2 } from "lucide-react";
import type { Scene, StoryboardProject } from "@/types/storyboard";
import { autoChunkCaptions, getScenePacingWps, isPacingOverLimit } from "@/types/storyboard";

interface StoryboardTabProps {
  project: StoryboardProject;
  activeSceneId: string;
  onSelectScene: (id: string) => void;
  onUpdateScene: (sceneId: string, patch: Partial<Scene>) => void;
  onDeleteScene: (sceneId: string) => void;
  onAddScene: () => void;
  onReviseScene: (sceneId: string) => void;
}

export function StoryboardTab({
  project,
  activeSceneId,
  onSelectScene,
  onUpdateScene,
  onDeleteScene,
  onAddScene,
  onReviseScene,
}: StoryboardTabProps) {
  return (
    <div className="flex flex-col gap-3 p-3">
      {project.scenes.map((scene) => {
        const active = scene.id === activeSceneId;
        const wps = getScenePacingWps(scene);
        const overLimit = isPacingOverLimit(scene);
        return (
          <div
            key={scene.id}
            className={`rounded-2xl border p-3 transition ${
              active ? "border-[#cddc4b]/50 bg-[#cddc4b]/[0.06]" : "border-white/[0.08] bg-[#201e1c]/60"
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectScene(scene.id)}
              className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] rounded-lg"
            >
              <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] font-bold uppercase text-[#cddc4b]">
                {scene.chapter}
              </span>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tab-nums ${
                  overLimit ? "bg-[#f97316]/15 text-[#fdba74]" : "bg-[#22c55e]/15 text-[#86efac]"
                }`}
              >
                {wps.toFixed(2)} w/s
              </span>
            </button>

            <textarea
              value={scene.voiceover_text}
              onChange={(e) => {
                const text = e.target.value;
                onUpdateScene(scene.id, { voiceover_text: text, caption_chunks: autoChunkCaptions(text) });
              }}
              rows={3}
              className="mt-2 w-full resize-none rounded-xl border border-white/[0.08] bg-[#161514] px-2.5 py-2 text-xs text-[#f7f6f2] outline-none focus:border-[#cddc4b]/60"
            />

            <div className="mt-2 flex flex-wrap gap-1">
              {scene.caption_chunks.slice(0, 3).map((chunk, i) => (
                <span key={i} className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-[9.5px] text-stone-300">
                  {chunk}
                </span>
              ))}
            </div>

            <div className="mt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onReviseScene(scene.id)}
                className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 py-1 text-[10px] font-bold text-stone-300 transition hover:bg-white/[0.09] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
              >
                <Sparkles className="h-3 w-3 text-[#cddc4b]" />
                Revisi AI
              </button>
              <button
                type="button"
                onClick={() => onDeleteScene(scene.id)}
                disabled={project.scenes.length <= 1}
                aria-label={`Hapus adegan ${scene.chapter}`}
                className="rounded-lg p-1.5 text-[#a8a29e] transition hover:bg-rose-500/15 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={onAddScene}
        className="flex items-center justify-center gap-1.5 rounded-2xl border border-dashed border-white/15 py-2.5 text-xs font-semibold text-[#a8a29e] transition hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
      >
        <Plus className="h-3.5 w-3.5" />
        Tambah Adegan
      </button>
    </div>
  );
}
