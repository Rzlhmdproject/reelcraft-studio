import { z } from "zod";

export const ProjectStatusSchema = z.enum([
  "Draft",
  "Revisi",
  "Siap Render",
  "Selesai",
]);
export type ProjectStatus = z.infer<typeof ProjectStatusSchema>;

export const BackgroundModeSchema = z.enum([
  "warm_sunlit_office",
  "cool_clean_studio",
]);
export type BackgroundMode = z.infer<typeof BackgroundModeSchema>;

export const CameraMoveSchema = z.enum([
  "hero_push_in",
  "pull_out_reveal",
  "rack_focus_dof",
  "whip_pan_cut",
  "subtle_drift",
]);
export type CameraMove = z.infer<typeof CameraMoveSchema>;

export const PresenterPoseSchema = z.enum([
  "idle_closed",
  "talk_open",
  "point_up",
  "thumbs_up_cta",
]);
export type PresenterPose = z.infer<typeof PresenterPoseSchema>;

export const UIComponentTypeSchema = z.enum([
  "comparison_tiles",
  "progressive_checklist",
  "macos_mockup",
  "summary_badge",
]);
export type UIComponentType = z.infer<typeof UIComponentTypeSchema>;

export const SfxTypeSchema = z.enum(["pop", "click", "whoosh", "chime"]);
export type SfxType = z.infer<typeof SfxTypeSchema>;

export const SfxEventSchema = z.object({
  id: z.string().min(1),
  type: SfxTypeSchema,
  offset_sec: z.number().min(0),
  volume_db: z.number().min(-40).max(0).default(-9),
});
export type SfxEvent = z.infer<typeof SfxEventSchema>;

export const SceneSchema = z.object({
  id: z.string().min(1),
  /** Label bebas untuk chip/track timeline, mis. "Hook" | "Step 1" | "CTA" — bukan enum tertutup. */
  chapter: z.string().min(1),
  /** Teks pill di stage SEKALIGUS headline kartu UI overlay (satu field, dua tempat tampil). */
  title: z.string().min(1),
  duration_sec: z.number().min(1).max(30),
  voiceover_text: z.string().min(1),
  caption_chunks: z.array(z.string().min(1)).min(1),
  background_mode: BackgroundModeSchema,
  camera_move: CameraMoveSchema,
  presenter_pose: PresenterPoseSchema,
  ui_component: UIComponentTypeSchema,
  ui_items: z.array(z.string().min(1)).max(4),
  sfx_events: z.array(SfxEventSchema).default([]),
});
export type Scene = z.infer<typeof SceneSchema>;

/**
 * PENTING: ini palet KARTU OVERLAY DI DALAM VIDEO (comparison_tiles, macos_mockup, dst),
 * TERPISAH dari palet chrome editor Warm Espresso Charcoal (--bg-rail/--accent-lime/dst di globals.css).
 * Jangan disatukan — keduanya sengaja berbeda tujuan.
 */
export const ThemeTokensSchema = z.object({
  bg_canvas: z.string(),
  bg_panel: z.string(),
  ink: z.string(),
  accent_primary: z.string().default("#16A34A"),
  accent_secondary: z.string().default("#2563EB"),
  highlight: z.string().default("#FDE047"),
  font_family: z.string().default("Inter"),
  card_radius_px: z.number().min(18).max(28).default(22),
});
export type ThemeTokens = z.infer<typeof ThemeTokensSchema>;

export const PolishSchema = z.object({
  film_grain_pct: z.number().min(2).max(4).default(3),
  vignette_pct: z.number().min(8).max(12).default(10),
  dof_blur_px: z.number().min(4).max(7).default(5),
});
export type Polish = z.infer<typeof PolishSchema>;

export const BgmTrackSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  bpm: z.number().positive(),
  mood: z.string().min(1),
  file: z.string().min(1),
});
export type BgmTrack = z.infer<typeof BgmTrackSchema>;

export const StoryboardProjectSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  status: ProjectStatusSchema,
  aspect_ratio: z.literal("9:16").default("9:16"),
  tone: z.string().min(1),
  presenter_enabled: z.boolean().default(true),
  target_lufs: z.number().min(-18).max(-13).default(-16),
  bgm_ducking_db: z.number().min(-30).max(-14).default(-24),
  bgm_track_id: z.string().min(1),
  updated_at: z.string(),
  theme_tokens: ThemeTokensSchema,
  polish: PolishSchema,
  scenes: z.array(SceneSchema).min(1),
});
export type StoryboardProject = z.infer<typeof StoryboardProjectSchema>;

/* ---------- Helper murni ---------- */

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function getScenePacingWps(scene: Scene): number {
  return countWords(scene.voiceover_text) / Math.max(0.1, scene.duration_sec);
}

export function isPacingOverLimit(scene: Scene, targetWps: number = 2.5): boolean {
  return getScenePacingWps(scene) > targetWps;
}

export function getTotalDuration(scenes: Scene[]): number {
  return scenes.reduce((sum, sc) => sum + sc.duration_sec, 0);
}

export function autoChunkCaptions(text: string, wordsPerChunk: number = 4): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const out: string[] = [];
  for (let i = 0; i < words.length; i += wordsPerChunk) {
    out.push(words.slice(i, i + wordsPerChunk).join(" "));
  }
  return out.length ? out : ["..."];
}

/** Format "mm:ss.s" (satu angka desimal) — satu sumber kebenaran, jangan diduplikasi di komponen. */
export function formatTimecode(sec: number): string {
  const safe = Math.max(0, sec);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${s < 10 ? "0" : ""}${s.toFixed(1)}`;
}
