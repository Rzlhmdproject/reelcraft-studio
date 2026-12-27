import { GoogleGenAI } from "@google/genai";
import { DEMO_PROJECT } from "@/lib/demoProject";
import {
  REVISE_SCENE_SYSTEM_PROMPT,
  buildStoryboardSystemPrompt,
} from "@/lib/prompts";
import {
  SceneSchema,
  StoryboardProjectSchema,
  type Scene,
  type StoryboardProject,
} from "@/types/storyboard";
import type { GenerateStoryboardRequest } from "@/lib/api-schemas";

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) return null;
  return new GoogleGenAI({ apiKey });
}

// Diperluas supaya cocok dengan MODEL_OPTIONS di halaman Settings — sebelumnya
// hanya 2.5-flash/pro yang di-allow sehingga pilihan model di Settings selalu diabaikan.
function resolveModel(requested?: string): string {
  const allowed = new Set([
    "gemini-4-hydrogen",
    "gemini-4-neon",
    "gemini-3.5-flash-lite",
    "gemini-2.5-flash",
    "gemini-2.5-pro",
  ]);
  if (requested && allowed.has(requested)) return requested;
  return "gemini-4-hydrogen";
}

function chunkCaptionWords(text: string, size = 4): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += size) {
    chunks.push(words.slice(i, i + size).join(" "));
  }
  return chunks.length ? chunks : ["..."];
}

function normalizeFallbackScene(
  base: Partial<Scene> | undefined,
  overrides: {
    id: string;
    duration_sec: number;
    title: string;
    voiceover_text: string;
    caption_chunks: string[];
    chapter: string;
  }
): Scene {
  return {
    id: overrides.id,
    chapter: base?.chapter ?? overrides.chapter,
    title: overrides.title,
    duration_sec: overrides.duration_sec,
    voiceover_text: overrides.voiceover_text,
    caption_chunks: overrides.caption_chunks,
    background_mode: base?.background_mode ?? "warm_sunlit_office",
    camera_move: base?.camera_move ?? "subtle_drift",
    presenter_pose: base?.presenter_pose ?? "idle_closed",
    ui_component: base?.ui_component ?? "macos_mockup",
    ui_items: base?.ui_items ?? [],
    sfx_events: base?.sfx_events ?? [],
  };
}

export function buildLocalFallbackStoryboard(
  params: Pick<GenerateStoryboardRequest, "topic" | "durationSec" | "tone" | "ctaText">
): StoryboardProject {
  const target = params.durationSec ?? 35;
  const hook = Math.max(4.5, Math.round(target * 0.17 * 2) / 2);
  const step = Math.round(((target - hook - 6) / 2) * 2) / 2;
  const cta = Math.max(5, target - hook - step * 2);
  const [s0, s1, s2, s3] = DEMO_PROJECT.scenes;
  const stamp = Date.now();

  return {
    ...DEMO_PROJECT,
    id: `proj-${stamp}`,
    title: params.topic,
    status: "Draft",
    tone: params.tone ?? "Santai",
    updated_at: new Date().toISOString(),
    scenes: [
      normalizeFallbackScene(s0, {
        id: `sc-1-${stamp}`,
        chapter: "Hook",
        duration_sec: hook,
        title: params.topic,
        voiceover_text: `Pengen paham ${params.topic.toLowerCase()} dengan cepat? Ikuti langkah simpel ini.`,
        caption_chunks: chunkCaptionWords(
          `Pengen paham ${params.topic.toLowerCase()} dengan cepat? Ikuti langkah simpel ini.`
        ),
      }),
      normalizeFallbackScene(s1, {
        id: `sc-2-${stamp}`,
        chapter: "Poin 1",
        duration_sec: step,
        title: "Poin Inti Pertama",
        voiceover_text:
          "Pertama, fokus pada satu masalah utama agar hasil langsung terasa dan mudah dipraktikkan.",
        caption_chunks: chunkCaptionWords(
          "Pertama, fokus pada satu masalah utama agar hasil langsung terasa."
        ),
      }),
      normalizeFallbackScene(s2, {
        id: `sc-3-${stamp}`,
        chapter: "Poin 2",
        duration_sec: step,
        title: "Langkah Eksekusi",
        voiceover_text:
          "Kedua, terapkan langkah berurutan tanpa banyak distraksi supaya hasilnya konsisten dan rapi.",
        caption_chunks: chunkCaptionWords(
          "Kedua, terapkan langkah berurutan agar hasilnya konsisten dan rapi."
        ),
      }),
      normalizeFallbackScene(s3, {
        id: `sc-4-${stamp}`,
        chapter: "CTA",
        duration_sec: cta,
        title: params.ctaText || "Simpan & Komen GOKIL",
        voiceover_text: params.ctaText
          ? `Kalau bermanfaat, ${params.ctaText.toLowerCase()}!`
          : "Kalau kamu ingin panduan lengkapnya, simpan video ini dan komen gokil di bawah ya!",
        caption_chunks: chunkCaptionWords(
          params.ctaText || "Simpan video ini dan komen gokil di bawah!"
        ),
      }),
    ],
  };
}

export async function generateStoryboardWithGemini(
  params: GenerateStoryboardRequest
): Promise<{ project: StoryboardProject; source: "gemini" | "fallback" }> {
  const ai = getClient();
  const fallback = () => ({
    project: buildLocalFallbackStoryboard(params),
    source: "fallback" as const,
  });
  if (!ai) return fallback();

  try {
    const systemInstruction = buildStoryboardSystemPrompt({
      durationSec: params.durationSec,
      targetWordsPerSec: params.targetWordsPerSec,
      forceHookContrast: params.forceHookContrast,
      usePresenter: params.usePresenter,
    });

    const response = await ai.models.generateContent({
      model: resolveModel(params.model),
      contents: [
        {
          role: "user",
          parts: [
            {
              text: JSON.stringify({
                topic: params.topic,
                duration_sec: params.durationSec,
                tone: params.tone,
                custom_cta: params.ctaText ?? null,
              }),
            },
          ],
        },
      ],
      config: { systemInstruction, responseMimeType: "application/json" },
    });

    const raw = response.text?.trim();
    if (!raw) throw new Error("Empty Gemini response");

    const merged = {
      ...buildLocalFallbackStoryboard(params),
      ...(JSON.parse(raw) as Partial<StoryboardProject>),
      updated_at: new Date().toISOString(),
    };

    // Validasi Zod — JSON dari Gemini tidak dipercaya mentah-mentah.
    const checked = StoryboardProjectSchema.safeParse(merged);
    if (!checked.success) return fallback();

    return { project: checked.data, source: "gemini" };
  } catch {
    return fallback();
  }
}

export async function reviseSceneWithGemini(params: {
  prevSceneSummary: string;
  targetScene: Scene;
  nextSceneSummary: string;
  instruction: string;
  model?: string;
}): Promise<{ scene: Scene; source: "gemini" | "fallback" }> {
  const ai = getClient();
  const fallback = () => {
    const updatedVo = `${params.targetScene.voiceover_text} (${params.instruction})`;
    return {
      scene: {
        ...params.targetScene,
        voiceover_text: updatedVo,
        caption_chunks: chunkCaptionWords(updatedVo),
      },
      source: "fallback" as const,
    };
  };
  if (!ai) return fallback();

  try {
    const response = await ai.models.generateContent({
      model: resolveModel(params.model),
      contents: [
        {
          role: "user",
          parts: [
            {
              text: JSON.stringify({
                prev_scene_summary: params.prevSceneSummary,
                target_scene: params.targetScene,
                next_scene_summary: params.nextSceneSummary,
                user_instruction: params.instruction,
              }),
            },
          ],
        },
      ],
      config: {
        systemInstruction: REVISE_SCENE_SYSTEM_PROMPT,
        responseMimeType: "application/json",
      },
    });

    const raw = response.text?.trim();
    if (!raw) throw new Error("Empty Gemini response");

    const merged = { ...params.targetScene, ...(JSON.parse(raw) as Partial<Scene>) };
    const checked = SceneSchema.safeParse(merged);
    if (!checked.success) return fallback();

    return { scene: checked.data, source: "gemini" };
  } catch {
    return fallback();
  }
}

export async function checkGeminiHealth(): Promise<{
  ok: boolean;
  configured: boolean;
  message: string;
}> {
  const configured = Boolean(process.env.GEMINI_API_KEY?.trim());
  if (!configured) {
    return {
      ok: true,
      configured: false,
      message: "GEMINI_API_KEY belum diatur — mode fallback lokal aktif.",
    };
  }
  return {
    ok: true,
    configured: true,
    message: "GEMINI_API_KEY terdeteksi dan siap digunakan.",
  };
}
