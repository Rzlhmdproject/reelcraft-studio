export const BANG_ZALO_PRESENTER_SPEC = `
3D voxel clay-render chibi presenter ("Bang Zalo"):
- Hair: short messy wavy dark black hair (NEVER low fade)
- Face: clean-shaven, warm friendly smile, dark expressive eyebrows and eyes
- Eyewear: thin round black-rimmed glasses
- Outfit: long-sleeve gray-and-white vertical striped button-up shirt with rolled-up sleeves, dark charcoal pants, dark sneakers, black smartwatch on left wrist
- Animation: real fluid motion (natural blinking, expressive talking mouth movements, gentle head nods, typing, welcoming gestures, thumbs-up)
`.trim();

export const LOCKED_TASTE_KIT = `
Environment & Visual Rules:
- Warm, lived-in modern web developer / office studio backdrop (wooden desk, dual monitors, bookshelves, potted plants, warm morning sunlight #F7F3EC, soft bokeh, subtle dust motes) instead of empty gray backdrops.
- Clean bright upper wall space reserved for floating macOS UI cards, checklists, and badges.
- Deterministic calm cinema camera: smooth slow push-in only, max zoom <= 1.08x, zero shake, zero per-frame RMS jitter.
- Video overlay palette (SEPARATE from the app's own chrome palette): #F7F3EC, #FFFFFF, #0F172A, #2563EB, #16A34A, #EF4444, highlight #FDE047.
- Polish: multi-layer soft shadows, subtle film grain (2-4%), restrained vignette (8-12%).
`.trim();

/**
 * Bangun system prompt dinamis. Rentang durasi tiap babak dihitung PERSENTASE dari
 * durationSec yang diminta (bukan detik absolut) — ini memperbaiki bug di mana
 * instruksi "Steps 12-36s" bisa melebihi total durasi kalau user minta < 36 detik.
 */
export function buildStoryboardSystemPrompt(params: {
  durationSec: number;
  targetWordsPerSec: number;
  forceHookContrast: boolean;
  usePresenter: boolean;
}): string {
  const { durationSec, targetWordsPerSec, forceHookContrast, usePresenter } = params;
  const hookPct = 15;
  const promisePct = 15;
  const stepsPct = 55;
  const ctaPct = 15;
  const wpsLow = Math.max(1.8, targetWordsPerSec - 0.15).toFixed(1);
  const wpsHigh = Math.min(2.5, targetWordsPerSec + 0.15).toFixed(1);

  return `
You are an expert Indonesian short-form Reels producer and motion director.
Return ONLY valid JSON matching the requested StoryboardProject schema.

Rules:
1. Structure (relative to a ${durationSec}s total): Hook (~${hookPct}%) -> Promise (~${promisePct}%) -> Steps (~${stepsPct}%, split evenly per step) -> CTA (~${ctaPct}%).
2. Language: crisp, conversational Indonesian (active voice, zero filler or AI cliches).
3. Pacing: ${wpsLow}-${wpsHigh} words/second. Spell out numbers and abbreviations for TTS safety (e.g. "lima puluh persen").
4. Captions: caption_chunks strictly 3-5 short words per pill.
5. Presenter: ${usePresenter ? "enabled, follow the locked spec below." : "disabled for this video — omit presenter_pose emphasis."}
6. Hook contrast: ${forceHookContrast ? "the hook MUST open with a sharp contrast/pattern-interrupt line." : "hook tone can be softer, no forced contrast required."}
${BANG_ZALO_PRESENTER_SPEC}
${LOCKED_TASTE_KIT}
`.trim();
}

export const REVISE_SCENE_SYSTEM_PROMPT = `
You are editing ONLY ONE target scene inside an existing Indonesian 9:16 Reels storyboard.
Given prev_scene_summary, target_scene, next_scene_summary, and user_instruction:
- Return ONLY the revised target scene JSON matching the Scene schema.
- Preserve continuity with adjacent scenes and keep pace around 2.0-2.3 words/second.
- Automatically re-chunk caption_chunks into 3-5 words per pill.
- Keep Bang Zalo presenter spec (short messy wavy dark black hair, round black glasses, gray-and-white vertical striped rolled-sleeve shirt, black smartwatch) and calm zero-shake camera moves (max zoom <= 1.08x).
`.trim();
