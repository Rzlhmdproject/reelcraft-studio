"use client";

import React, { useState } from "react";
import type { Scene, StoryboardProject } from "@/types/storyboard";
import { StoryboardTab } from "./StoryboardTab";
import { VisualTab } from "./VisualTab";
import { AudioTab } from "./AudioTab";
import { BrandTab } from "./BrandTab";

type TabId = "storyboard" | "visual" | "audio" | "brand";
const TABS: Array<{ id: TabId; label: string }> = [
  { id: "storyboard", label: "Storyboard" },
  { id: "visual", label: "Visual & Kamera" },
  { id: "audio", label: "Audio & SFX" },
  { id: "brand", label: "Taste & Brand" },
];

interface LeftPaneProps {
  project: StoryboardProject;
  activeScene: Scene;
  onSelectScene: (id: string) => void;
  onUpdateProject: (patch: Partial<StoryboardProject>) => void;
  onUpdateScene: (sceneId: string, patch: Partial<Scene>) => void;
  onDeleteScene: (sceneId: string) => void;
  onAddScene: () => void;
  onReviseScene: (sceneId: string) => void;
}

export function LeftPane(props: LeftPaneProps) {
  const [tab, setTab] = useState<TabId>("storyboard");

  return (
    <div className="flex h-full flex-col border-r border-white/[0.08] bg-[#201e1c]">
      <div className="flex gap-4 border-b border-white/[0.08] px-3 pt-2" role="tablist">
        {TABS.map((t) => {
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`border-b-2 pb-2 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                active ? "border-[#cddc4b] text-white" : "border-transparent text-[#a8a29e] hover:text-stone-200"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto thin-scroll">
        {tab === "storyboard" && (
          <StoryboardTab
            project={props.project}
            activeSceneId={props.activeScene.id}
            onSelectScene={props.onSelectScene}
            onUpdateScene={props.onUpdateScene}
            onDeleteScene={props.onDeleteScene}
            onAddScene={props.onAddScene}
            onReviseScene={props.onReviseScene}
          />
        )}
        {tab === "visual" && (
          <VisualTab
            project={props.project}
            scene={props.activeScene}
            onUpdateScene={(patch) => props.onUpdateScene(props.activeScene.id, patch)}
          />
        )}
        {tab === "audio" && (
          <AudioTab
            project={props.project}
            scene={props.activeScene}
            onUpdateProject={props.onUpdateProject}
            onUpdateScene={(patch) => props.onUpdateScene(props.activeScene.id, patch)}
          />
        )}
        {tab === "brand" && <BrandTab project={props.project} onUpdateProject={props.onUpdateProject} />}
      </div>
    </div>
  );
}
