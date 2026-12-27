"use client";

import React from "react";
import { Play, Plus, Trash2 } from "lucide-react";
import { BGM_LIBRARY } from "@/lib/demoProject";
import { playSfxPreview } from "@/lib/audioPreview";
import { SfxTypeSchema, type Scene, type StoryboardProject } from "@/types/storyboard";

interface AudioTabProps {
  project: StoryboardProject;
  scene: Scene;
  onUpdateProject: (patch: Partial<StoryboardProject>) => void;
  onUpdateScene: (patch: Partial<Scene>) => void;
}

export function AudioTab({ project, scene, onUpdateProject, onUpdateScene }: AudioTabProps) {
  return (
    <div className="flex flex-col gap-4 p-3">
      <div>
        <span className="mb-1.5 block text-[11px] font-semibold text-[#a8a29e]">Target Loudness</span>
        <input
          type="range"
          min={-18}
          max={-13}
          step={0.5}
          value={project.target_lufs}
          onChange={(e) => onUpdateProject({ target_lufs: Number(e.target.value) })}
          className="w-full accent-[#cddc4b]"
        />
        <div className="mt-1 text-right text-[11px] font-bold text-[#cddc4b] tab-nums">
          {project.target_lufs.toFixed(1)} LUFS
        </div>
      </div>

      <div>
        <span className="mb-1.5 block text-[11px] font-semibold text-[#a8a29e]">BGM Ducking</span>
        <input
          type="range"
          min={-30}
          max={-14}
          step={1}
          value={project.bgm_ducking_db}
          onChange={(e) => onUpdateProject({ bgm_ducking_db: Number(e.target.value) })}
          className="w-full accent-[#cddc4b]"
        />
        <div className="mt-1 text-right text-[11px] font-bold text-[#cddc4b] tab-nums">
          {project.bgm_ducking_db} dB
        </div>
      </div>

      <label className="block">
        <span className="mb-1 block text-[11px] font-semibold text-[#a8a29e]">Pustaka BGM</span>
        <select
          value={project.bgm_track_id}
          onChange={(e) => onUpdateProject({ bgm_track_id: e.target.value })}
          className="w-full rounded-lg border border-white/[0.08] bg-[#161514] px-2.5 py-1.5 text-xs font-semibold text-[#f7f6f2] outline-none focus:border-[#cddc4b]/60"
        >
          {BGM_LIBRARY.map((t) => (
            <option key={t.id} value={t.id} className="bg-[#201e1c]">
              {t.name} • {t.bpm} BPM
            </option>
          ))}
        </select>
      </label>

      <div className="rounded-xl border border-white/[0.08] bg-[#201e1c]/60 p-3">
        <div className="mb-2 text-[11px] font-bold text-[#a8a29e]">SFX pada adegan ini</div>
        <ul className="space-y-1.5">
          {scene.sfx_events.map((ev, idx) => (
            <li key={ev.id} className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-2 py-1.5">
              <button
                type="button"
                onClick={() => playSfxPreview(ev.type)}
                className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] rounded"
              >
                <Play className="h-3 w-3 text-[#cddc4b]" />
                {ev.type} @ {ev.offset_sec.toFixed(1)}s
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateScene({ sfx_events: scene.sfx_events.filter((_, i) => i !== idx) })
                }
                aria-label="Hapus SFX"
                className="rounded p-1 text-[#a8a29e] hover:bg-rose-500/15 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() =>
            onUpdateScene({
              sfx_events: [
                ...scene.sfx_events,
                { id: `sfx-${Date.now()}`, type: SfxTypeSchema.options[0]!, offset_sec: 0.5, volume_db: -9 },
              ],
            })
          }
          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-white/15 py-1.5 text-[11px] font-semibold text-[#a8a29e] transition hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
        >
          <Plus className="h-3 w-3" />
          Tambah SFX
        </button>
      </div>
    </div>
  );
}
