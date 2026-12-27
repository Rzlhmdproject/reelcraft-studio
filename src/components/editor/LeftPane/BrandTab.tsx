"use client";

import React from "react";
import { Lock } from "lucide-react";
import { BANG_ZALO_PRESENTER_SPEC } from "@/lib/prompts";
import type { StoryboardProject } from "@/types/storyboard";

interface BrandTabProps {
  project: StoryboardProject;
  onUpdateProject: (patch: Partial<StoryboardProject>) => void;
}

const HIGHLIGHT_SWATCHES = ["#FDE047", "#CDDC4B", "#F97316", "#22C55E"];

export function BrandTab({ project, onUpdateProject }: BrandTabProps) {
  const specLines = BANG_ZALO_PRESENTER_SPEC.split("\n").filter((l) => l.trim().startsWith("-"));

  return (
    <div className="flex flex-col gap-4 p-3">
      <div className="rounded-xl border border-white/[0.08] bg-[#201e1c]/60 p-3">
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-[#cddc4b]">
          <Lock className="h-3 w-3" />
          Presenter Bang Zalo — Terkunci
        </div>
        <ul className="space-y-1.5">
          {specLines.map((line, i) => (
            <li key={i} className="flex gap-2 text-[11px] leading-relaxed text-stone-300">
              <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-[#cddc4b]" />
              <span>{line.replace(/^-\s*/, "")}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <span className="mb-1.5 block text-[11px] font-semibold text-[#a8a29e]">Warna Highlight Caption</span>
        <div className="flex gap-2">
          {HIGHLIGHT_SWATCHES.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => onUpdateProject({ theme_tokens: { ...project.theme_tokens, highlight: hex } })}
              aria-label={`Pakai warna ${hex}`}
              className={`h-8 w-8 rounded-lg border-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                project.theme_tokens.highlight === hex ? "border-white" : "border-transparent"
              }`}
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
