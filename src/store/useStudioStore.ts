"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Scene, StoryboardProject } from "@/types/storyboard";
import { DEMO_PROJECT } from "@/lib/demoProject";

const MAX_HISTORY = 30;

interface StudioState {
  projects: StoryboardProject[];
  activeProjectId: string | null;
  activeSceneId: string | null;
  playheadSec: number;
  isPlaying: boolean;
  safeZoneOn: boolean;
  defaultModel: string;
  historyPast: StoryboardProject[][];
  historyFuture: StoryboardProject[][];

  getActiveProject: () => StoryboardProject | undefined;
  selectProject: (id: string) => void;
  selectScene: (sceneId: string) => void;
  setPlayhead: (sec: number) => void;
  setPlaying: (playing: boolean) => void;
  toggleSafeZone: () => void;
  setDefaultModel: (model: string) => void;

  createProject: (project: StoryboardProject) => void;
  duplicateProject: (id: string) => void;
  deleteProject: (id: string) => void;
  updateProject: (id: string, patch: Partial<StoryboardProject>) => void;

  updateScene: (projectId: string, sceneId: string, patch: Partial<Scene>) => void;
  addScene: (projectId: string, scene: Scene) => void;
  deleteScene: (projectId: string, sceneId: string) => void;
  reorderScenes: (projectId: string, fromIdx: number, toIdx: number) => void;

  undo: () => void;
  redo: () => void;
}

function cloneProjects(list: StoryboardProject[]): StoryboardProject[] {
  return JSON.parse(JSON.stringify(list));
}

export const useStudioStore = create<StudioState>()(
  persist(
    (set, get) => ({
      projects: [DEMO_PROJECT],
      activeProjectId: DEMO_PROJECT.id,
      activeSceneId: DEMO_PROJECT.scenes[0]?.id ?? null,
      playheadSec: 0,
      isPlaying: false,
      safeZoneOn: false,
      defaultModel: "gemini-4-hydrogen",
      historyPast: [],
      historyFuture: [],

      getActiveProject: () => {
        const { projects, activeProjectId } = get();
        return projects.find((p) => p.id === activeProjectId) ?? projects[0];
      },

      selectProject: (id) =>
        set((state) => {
          const found = state.projects.find((p) => p.id === id);
          return {
            activeProjectId: id,
            activeSceneId: found?.scenes[0]?.id ?? null,
            playheadSec: 0,
            isPlaying: false,
          };
        }),

      selectScene: (sceneId) => set({ activeSceneId: sceneId }),
      setPlayhead: (sec) => set({ playheadSec: Math.max(0, sec) }),
      setPlaying: (playing) => set({ isPlaying: playing }),
      toggleSafeZone: () => set((s) => ({ safeZoneOn: !s.safeZoneOn })),
      setDefaultModel: (model) => set({ defaultModel: model }),

      createProject: (project) =>
        set((s) => ({
          historyPast: [...s.historyPast.slice(-MAX_HISTORY + 1), cloneProjects(s.projects)],
          historyFuture: [],
          projects: [project, ...s.projects],
          activeProjectId: project.id,
          activeSceneId: project.scenes[0]?.id ?? null,
          playheadSec: 0,
        })),

      duplicateProject: (id) =>
        set((s) => {
          const orig = s.projects.find((p) => p.id === id);
          if (!orig) return s;
          const copy: StoryboardProject = {
            ...cloneProjects([orig])[0]!,
            id: `${orig.id}-copy-${Date.now()}`,
            title: `${orig.title} (Salinan)`,
            status: "Draft",
            updated_at: new Date().toISOString(),
          };
          return {
            historyPast: [...s.historyPast.slice(-MAX_HISTORY + 1), cloneProjects(s.projects)],
            historyFuture: [],
            projects: [copy, ...s.projects],
          };
        }),

      deleteProject: (id) =>
        set((s) => {
          const next = s.projects.filter((p) => p.id !== id);
          return {
            historyPast: [...s.historyPast.slice(-MAX_HISTORY + 1), cloneProjects(s.projects)],
            historyFuture: [],
            projects: next,
            activeProjectId: s.activeProjectId === id ? (next[0]?.id ?? null) : s.activeProjectId,
          };
        }),

      updateProject: (id, patch) =>
        set((s) => ({
          historyPast: [...s.historyPast.slice(-MAX_HISTORY + 1), cloneProjects(s.projects)],
          historyFuture: [],
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, ...patch, updated_at: new Date().toISOString() } : p
          ),
        })),

      updateScene: (projectId, sceneId, patch) =>
        set((s) => ({
          historyPast: [...s.historyPast.slice(-MAX_HISTORY + 1), cloneProjects(s.projects)],
          historyFuture: [],
          projects: s.projects.map((p) =>
            p.id !== projectId
              ? p
              : {
                  ...p,
                  updated_at: new Date().toISOString(),
                  scenes: p.scenes.map((sc) => (sc.id === sceneId ? { ...sc, ...patch } : sc)),
                }
          ),
        })),

      addScene: (projectId, scene) =>
        set((s) => ({
          historyPast: [...s.historyPast.slice(-MAX_HISTORY + 1), cloneProjects(s.projects)],
          historyFuture: [],
          projects: s.projects.map((p) =>
            p.id !== projectId
              ? p
              : { ...p, updated_at: new Date().toISOString(), scenes: [...p.scenes, scene] }
          ),
          activeSceneId: scene.id,
        })),

      deleteScene: (projectId, sceneId) =>
        set((s) => ({
          historyPast: [...s.historyPast.slice(-MAX_HISTORY + 1), cloneProjects(s.projects)],
          historyFuture: [],
          projects: s.projects.map((p) => {
            if (p.id !== projectId || p.scenes.length <= 1) return p;
            return {
              ...p,
              updated_at: new Date().toISOString(),
              scenes: p.scenes.filter((sc) => sc.id !== sceneId),
            };
          }),
        })),

      reorderScenes: (projectId, fromIdx, toIdx) =>
        set((s) => ({
          historyPast: [...s.historyPast.slice(-MAX_HISTORY + 1), cloneProjects(s.projects)],
          historyFuture: [],
          projects: s.projects.map((p) => {
            if (p.id !== projectId) return p;
            const list = [...p.scenes];
            const [moved] = list.splice(fromIdx, 1);
            if (!moved) return p;
            list.splice(toIdx, 0, moved);
            return { ...p, scenes: list, updated_at: new Date().toISOString() };
          }),
        })),

      undo: () =>
        set((s) => {
          if (s.historyPast.length === 0) return s;
          const prev = s.historyPast[s.historyPast.length - 1]!;
          return {
            projects: prev,
            historyPast: s.historyPast.slice(0, -1),
            historyFuture: [cloneProjects(s.projects), ...s.historyFuture.slice(0, MAX_HISTORY - 1)],
          };
        }),

      redo: () =>
        set((s) => {
          if (s.historyFuture.length === 0) return s;
          const next = s.historyFuture[0]!;
          return {
            projects: next,
            historyPast: [...s.historyPast.slice(-MAX_HISTORY + 1), cloneProjects(s.projects)],
            historyFuture: s.historyFuture.slice(1),
          };
        }),
    }),
    {
      name: "reelcraft-studio-store-v1",
      partialize: (s) => ({
        projects: s.projects,
        defaultModel: s.defaultModel,
        safeZoneOn: s.safeZoneOn,
      }),
    }
  )
);
