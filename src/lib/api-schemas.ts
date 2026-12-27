import { z } from "zod";
import { SceneSchema, StoryboardProjectSchema } from "@/types/storyboard";

export const GenerateStoryboardRequestSchema = z.object({
  topic: z.string().min(3),
  durationSec: z.number().min(15).max(90).default(35),
  tone: z.string().default("Santai"),
  ctaText: z.string().optional(),
  model: z.string().optional(),
  aspectRatio: z.literal("9:16").default("9:16"),
  usePresenter: z.boolean().default(true),
  forceHookContrast: z.boolean().default(true),
  targetWordsPerSec: z.number().min(1.8).max(2.5).default(2.1),
});
export type GenerateStoryboardRequest = z.infer<
  typeof GenerateStoryboardRequestSchema
>;

export const GenerateStoryboardResponseSchema = z.object({
  project: StoryboardProjectSchema,
  source: z.enum(["gemini", "fallback"]),
});
export type GenerateStoryboardResponse = z.infer<
  typeof GenerateStoryboardResponseSchema
>;

export const ReviseSceneRequestSchema = z.object({
  prevSceneSummary: z.string().default(""),
  targetScene: SceneSchema,
  nextSceneSummary: z.string().default(""),
  instruction: z.string().min(2),
  model: z.string().optional(),
});
export type ReviseSceneRequest = z.infer<typeof ReviseSceneRequestSchema>;
