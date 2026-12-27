import type { ProjectStatus } from "@/types/storyboard";

// Terpusat di sini — sebelumnya didefinisikan ulang identik di tiap halaman.
// Draft dipetakan ke --ink-muted (#a8a29e), bukan amber off-brand, supaya
// tetap di dalam palet Warm Espresso Charcoal yang terkunci.
export const STATUS_COLOR: Record<ProjectStatus, string> = {
  Draft: "#a8a29e",
  Revisi: "#f97316",
  "Siap Render": "#22c55e",
  Selesai: "#cddc4b",
};
