"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import gsap from "gsap";
import { Sidebar } from "@/components/editor/Sidebar";
import { TopBar } from "@/components/editor/TopBar";
import { CommandPalette } from "@/components/editor/CommandPalette";
import { LeftPane } from "@/components/editor/LeftPane/LeftPane";
import { StagePreview916 } from "@/components/editor/StagePreview916";
import { TimelineDock } from "@/components/editor/TimelineDock";
import { ExportModal } from "@/components/editor/ExportModal";
import { useStudioStore } from "@/store/useStudioStore";
import { getTotalDuration } from "@/types/storyboard";
import { playSfxPreview } from "@/lib/audioPreview";
import type { SfxType } from "@/types/storyboard";

export default function ProjectEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const projects = useStudioStore((s) => s.projects);
  const activeSceneId = useStudioStore((s) => s.activeSceneId);
  const selectProject = useStudioStore((s) => s.selectProject);
  const selectScene = useStudioStore((s) => s.selectScene);
  const updateProject = useStudioStore((s) => s.updateProject);
  const updateScene = useStudioStore((s) => s.updateScene);
  const addScene = useStudioStore((s) => s.addScene);
  const deleteScene = useStudioStore((s) => s.deleteScene);
  const undo = useStudioStore((s) => s.undo);
  const redo = useStudioStore((s) => s.redo);
  const historyPast = useStudioStore((s) => s.historyPast);
  const historyFuture = useStudioStore((s) => s.historyFuture);
  const safeZoneOn = useStudioStore((s) => s.safeZoneOn);
  const toggleSafeZone = useStudioStore((s) => s.toggleSafeZone);

  const project = projects.find((p) => p.id === params.id);

  const [collapsed, setCollapsed] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [playheadSec, setPlayheadSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState<0.5 | 1 | 1.5>(1);
  const [loop, setLoop] = useState(false);

  const lastTickRef = useRef<number>(0);

  useEffect(() => {
    if (params.id) selectProject(params.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  const totalDuration = project ? getTotalDuration(project.scenes) : 0;

  // Clock playback berbasis gsap.ticker.
  useEffect(() => {
    if (!isPlaying || !project) return;
    lastTickRef.current = performance.now();
    const tick = () => {
      const now = performance.now();
      const delta = ((now - lastTickRef.current) / 1000) * rate;
      lastTickRef.current = now;
      setPlayheadSec((prev) => {
        const next = prev + delta;
        if (next >= totalDuration) {
          if (loop) return 0;
          setIsPlaying(false);
          return totalDuration;
        }
        return next;
      });
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [isPlaying, rate, loop, totalDuration, project]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
        setExportOpen(false);
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#161514] text-[#a8a29e]">
        <div className="text-center">
          <p className="text-sm font-semibold text-white">Proyek tidak ditemukan.</p>
          <button
            type="button"
            onClick={() => router.push("/projects")}
            className="mt-3 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#151413]"
          >
            Kembali ke Proyek Saya
          </button>
        </div>
      </div>
    );
  }

  const activeScene = project.scenes.find((s) => s.id === activeSceneId) ?? project.scenes[0]!;

  const handleAddScene = () => {
    addScene(project.id, {
      ...activeScene,
      id: `sc-${Date.now()}`,
      chapter: "Adegan Baru",
      title: "Judul baru",
      voiceover_text: "Tulis naskah voiceover di sini.",
      caption_chunks: ["Tulis naskah voiceover", "di sini."],
      sfx_events: [],
    });
  };

  const handleReviseScene = async (sceneId: string) => {
    const idx = project.scenes.findIndex((s) => s.id === sceneId);
    const target = project.scenes[idx];
    if (!target) return;
    const instruction = window.prompt("Instruksi revisi untuk Gemini:", "Buat lebih singkat dan energik");
    if (!instruction) return;
    try {
      const res = await fetch("/api/revise-scene", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prevSceneSummary: project.scenes[idx - 1]?.title ?? "",
          targetScene: target,
          nextSceneSummary: project.scenes[idx + 1]?.title ?? "",
          instruction,
        }),
      });
      const data = (await res.json()) as { scene: typeof target };
      updateScene(project.id, sceneId, data.scene);
    } catch {
      // gagal diam-diam — fallback tetap di-handle di server
    }
  };

  const handlePreviewSfx = (type: SfxType) => playSfxPreview(type);

  return (
    <div className="flex min-h-screen bg-[#161514] text-[#f7f6f2]">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((p) => !p)} activeProjectId={project.id} />

      <div className="flex min-w-0 flex-1 flex-col bg-[#201e1c]">
        <TopBar
          mode="editor"
          title={project.title}
          onTitleChange={(next) => updateProject(project.id, { title: next })}
          canUndo={historyPast.length > 0}
          canRedo={historyFuture.length > 0}
          onUndo={undo}
          onRedo={redo}
          safeZoneOn={safeZoneOn}
          onToggleSafeZone={toggleSafeZone}
          onOpenExport={() => setExportOpen(true)}
          onOpenCommandPalette={() => setPaletteOpen(true)}
        />

        <div className="grid min-h-0 flex-1 grid-cols-12">
          <div className="col-span-4 min-h-0 lg:col-span-4">
            <LeftPane
              project={project}
              activeScene={activeScene}
              onSelectScene={selectScene}
              onUpdateProject={(patch) => updateProject(project.id, patch)}
              onUpdateScene={(sceneId, patch) => updateScene(project.id, sceneId, patch)}
              onDeleteScene={(sceneId) => deleteScene(project.id, sceneId)}
              onAddScene={handleAddScene}
              onReviseScene={handleReviseScene}
            />
          </div>

          <div className="col-span-8 flex min-h-0 flex-col lg:col-span-8">
            <StagePreview916
              project={project}
              activeScene={activeScene}
              playheadSec={playheadSec}
              totalDurationSec={totalDuration}
              isPlaying={isPlaying}
              playbackRate={rate}
              loop={loop}
              safeZoneOn={safeZoneOn}
              onTogglePlay={() => setIsPlaying((p) => !p)}
              onSeek={setPlayheadSec}
              onRateChange={setRate}
              onToggleLoop={() => setLoop((p) => !p)}
              onToggleSafeZone={toggleSafeZone}
            />
          </div>
        </div>

        <TimelineDock
          scenes={project.scenes}
          activeSceneId={activeScene.id}
          playheadSec={playheadSec}
          totalDurationSec={totalDuration}
          onSelectScene={(id, jumpToSec) => {
            selectScene(id);
            setPlayheadSec(jumpToSec);
          }}
          onSeek={setPlayheadSec}
          onPreviewSfx={handlePreviewSfx}
        />
      </div>

      <ExportModal open={exportOpen} project={project} onClose={() => setExportOpen(false)} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        projects={projects.map((p) => ({ id: p.id, title: p.title }))}
      />
    </div>
  );
}
