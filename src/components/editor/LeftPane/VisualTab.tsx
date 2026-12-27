"use client";

import React from "react";
import type { Scene, StoryboardProject } from "@/types/storyboard";
import {
  BackgroundModeSchema,
  CameraMoveSchema,
  PresenterPoseSchema,
  UIComponentTypeSchema,
} from "@/types/storyboard";

interface VisualTabProps {
  project: StoryboardProject;
  scene: Scene;
  onUpdateScene: (patch: Partial<Scene>) => void;
}

function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold text-[#a8a29e]">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="w-full rounded-lg border border-white/[0.08] bg-[#161514] px-2.5 py-1.5 text-xs font-semibold text-[#f7f6f2] outline-none focus:border-[#cddc4b]/60"
      >
        {options.map((opt) => (
          <option key={opt} value={opt} className="bg-[#201e1c]">
            {opt}
          </option>
        ))}
      </select>
    </label>
  );
}

export function VisualTab({ project, scene, onUpdateScene }: VisualTabProps) {
  return (
    <div className="flex flex-col gap-3 p-3">
      <SelectField
        label="Pose Presenter"
        value={scene.presenter_pose}
        options={PresenterPoseSchema.options}
        onChange={(v) => onUpdateScene({ presenter_pose: v })}
      />
      <SelectField
        label="Latar Belakang"
        value={scene.background_mode}
        options={BackgroundModeSchema.options}
        onChange={(v) => onUpdateScene({ background_mode: v })}
      />
      <SelectField
        label="Gerakan Kamera"
        value={scene.camera_move}
        options={CameraMoveSchema.options}
        onChange={(v) => onUpdateScene({ camera_move: v })}
      />
      <SelectField
        label="Komponen UI Overlay"
        value={scene.ui_component}
        options={UIComponentTypeSchema.options}
        onChange={(v) => onUpdateScene({ ui_component: v })}
      />

      <label className="block">
        <span className="mb-1 block text-[11px] font-semibold text-[#a8a29e]">Durasi Adegan (detik)</span>
        <input
          type="number"
          min={1}
          max={30}
          step={0.5}
          value={scene.duration_sec}
          onChange={(e) => onUpdateScene({ duration_sec: Math.min(30, Math.max(1, Number(e.target.value) || 1)) })}
          className="w-full rounded-lg border border-white/[0.08] bg-[#161514] px-2.5 py-1.5 text-xs font-semibold text-[#f7f6f2] tab-nums outline-none focus:border-[#cddc4b]/60"
        />
      </label>

      <div className="rounded-xl border border-white/[0.07] bg-[#201e1c]/60 p-3 text-[11px] text-[#a8a29e]">
        Intensitas grain {project.polish.film_grain_pct}% • vignette {project.polish.vignette_pct}% • DOF blur{" "}
        {project.polish.dof_blur_px}px — diatur di level proyek (konsisten di semua adegan).
      </div>
    </div>
  );
}
