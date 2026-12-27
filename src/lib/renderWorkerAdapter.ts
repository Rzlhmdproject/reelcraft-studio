import type { StoryboardProject } from "@/types/storyboard";

export interface RenderJobStatus {
  jobId: string;
  state: "queued" | "rendering" | "done" | "error";
  progressPct: number;
  outputUrl?: string;
  message?: string;
}

export interface RenderWorkerAdapter {
  readonly name: string;
  readonly isAvailable: boolean;
  submitJob(project: StoryboardProject): Promise<RenderJobStatus>;
  getStatus(jobId: string): Promise<RenderJobStatus>;
}

export const defaultRenderWorkerAdapter: RenderWorkerAdapter = {
  name: "HyperFrames / Playwright + FFmpeg Adapter",
  isAvailable: false,
  async submitJob(project) {
    return {
      jobId: `dryrun-${project.id}-${Date.now()}`,
      state: "queued",
      progressPct: 0,
      message:
        "Adapter siap dihubungkan ke worker headless (HyperFrames CLI atau Playwright + FFmpeg).",
    };
  },
  async getStatus(jobId) {
    return {
      jobId,
      state: "queued",
      progressPct: 0,
      message: "Menunggu koneksi render worker eksternal.",
    };
  },
};
