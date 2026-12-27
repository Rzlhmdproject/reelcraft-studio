"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Clapperboard, Loader2, Sparkles } from "lucide-react";
import { AppShell } from "@/components/editor/AppShell";
import { useStudioStore } from "@/store/useStudioStore";
import { getTotalDuration, type StoryboardProject } from "@/types/storyboard";
import type { GenerateStoryboardResponse } from "@/lib/api-schemas";
import { STATUS_COLOR as STATUS_DOT } from "@/lib/status-colors";

const EXAMPLE_PROMPTS = [
  "Tips atur gaji pertama",
  "Cara bikin CV ATS friendly",
  "Aturan 2 menit anti nunda kerja",
  "Cara balas WhatsApp profesional",
];

const DURATIONS = [30, 35, 45] as const;
const TONES = ["Santai", "Profesional", "Storytelling"] as const;

const SKELETON_STEPS = [
  "Merancang Hook kontras 0–6s...",
  "Menyusun langkah & caption 3–5 kata...",
  "Mengatur kamera push-in & cue SFX...",
];

export default function HomePage() {
  const router = useRouter();
  const projects = useStudioStore((s) => s.projects);
  const createProject = useStudioStore((s) => s.createProject);
  const defaultModel = useStudioStore((s) => s.defaultModel);

  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState<(typeof DURATIONS)[number]>(35);
  const [tone, setTone] = useState<(typeof TONES)[number]>("Santai");
  const [usePresenter, setUsePresenter] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [customCta, setCustomCta] = useState("Komen GOKIL untuk panduan lengkap!");
  const [forceHookContrast, setForceHookContrast] = useState(true);
  const [targetPace, setTargetPace] = useState("2.1");

  const [generating, setGenerating] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const stats = useMemo(() => {
    const total = projects.length;
    const avgDur = total > 0 ? projects.reduce((sum, p) => sum + getTotalDuration(p.scenes), 0) / total : 0;
    const readyCount = projects.filter((p) => p.status === "Siap Render" || p.status === "Selesai").length;
    return { total, avgDur, readyCount };
  }, [projects]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = topic.trim();
    if (!cleaned) {
      setErrorMsg("Tulis topik video terlebih dahulu.");
      return;
    }

    setErrorMsg(null);
    setGenerating(true);
    setStepIdx(0);

    const timer = window.setInterval(() => {
      setStepIdx((prev) => Math.min(SKELETON_STEPS.length - 1, prev + 1));
    }, 950);

    try {
      // Field disamakan camelCase dengan GenerateStoryboardRequestSchema — sebelumnya
      // snake_case di sini tidak cocok sama sekali dengan Zod schema API (Bug #1).
      const res = await fetch("/api/generate-storyboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: cleaned,
          durationSec: duration,
          aspectRatio: "9:16",
          tone,
          usePresenter,
          ctaText: customCta.trim() || undefined,
          forceHookContrast,
          targetWordsPerSec: Number(targetPace) || 2.1,
          model: defaultModel,
        }),
      });

      if (!res.ok) throw new Error(`Gagal membuat storyboard (HTTP ${res.status})`);

      const data = (await res.json()) as GenerateStoryboardResponse;
      createProject(data.project);
      router.push(`/project/${data.project.id}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Terjadi kesalahan saat menyusun storyboard.");
    } finally {
      window.clearInterval(timer);
      setGenerating(false);
    }
  };

  return (
    <AppShell title="Studio Overview">
      <div className="space-y-6">
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="hero-card relative flex min-h-[304px] flex-col justify-between p-6 shadow-[0_20px_44px_-14px_rgba(0,0,0,0.55)] sm:p-7 lg:col-span-7">
            <div className="relative z-10 max-w-[360px]">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-stone-300">
                <span className="h-[2px] w-3.5 rounded-full bg-[#f97316]" />
                <span>ReelCraft Studio</span>
              </div>
              <h2 className="mb-5 text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-[34px]">
                Ubah Ide Jadi
                <br />
                Reels Siap Tayang
              </h2>
              <a
                href="#composer"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-extrabold text-[#151413] shadow-lg transition hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Buat Video Baru
              </a>
            </div>

            <div className="glass-stat relative z-10 mt-6 grid grid-cols-2 gap-3 px-4 py-3.5 sm:grid-cols-4">
              <div>
                <div className="text-xl font-bold leading-none text-white tab-nums">{stats.total}</div>
                <div className="mt-1.5 text-[11px] text-stone-300">Proyek</div>
              </div>
              <div>
                <div className="text-xl font-bold leading-none text-white tab-nums">{stats.avgDur.toFixed(1)}s</div>
                <div className="mt-1.5 text-[11px] text-stone-300">Avg Durasi</div>
              </div>
              <div>
                <div className="text-xl font-bold leading-none text-white tab-nums">-16.0</div>
                <div className="mt-1.5 text-[11px] text-stone-300">Target LUFS</div>
              </div>
              <div>
                <div className="text-xl font-bold leading-none text-white tab-nums">{stats.readyCount}</div>
                <div className="mt-1.5 text-[11px] text-stone-300">Siap Render</div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-5">
            <div className="panel flex flex-1 flex-col justify-between p-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-white">Live Pacing Curve</span>
                <span className="rounded-md border border-white/10 bg-black/50 px-2 py-0.5 text-[11px] font-bold text-[#cddc4b] tab-nums">
                  {targetPace} w/s
                </span>
              </div>
              <div className="flex justify-between text-[10px] text-[#a8a29e] tab-nums">
                <span>Hook 0s</span>
                <span>CTA {duration}s</span>
              </div>
            </div>

            <div className="panel flex items-center justify-between gap-4 p-5">
              <div>
                <div className="text-3xl font-bold leading-none text-[#cddc4b] tab-nums">1080p</div>
                <div className="mt-2 text-[11px] font-semibold text-[#22c55e]">Zero-shake • 9:16 30fps</div>
              </div>
            </div>
          </div>
        </section>

        <section id="composer" className="panel p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">Susun Storyboard Baru</h3>
              <p className="text-xs text-[#a8a29e]">Masukkan topik edukasi atau tips, AI akan menyusun strukturnya.</p>
            </div>
          </div>

          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <textarea
                rows={3}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                disabled={generating}
                placeholder="Contoh: Tips atur gaji pertama 50/30/20 untuk fresh graduate..."
                className="w-full resize-none rounded-2xl border border-white/[0.10] bg-[#1a1816] px-4 py-3 text-sm text-[#f7f6f2] placeholder-[#78716c] outline-none transition focus:border-[#cddc4b]/60 focus:ring-2 focus:ring-[#cddc4b]/20 disabled:opacity-60"
              />
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {EXAMPLE_PROMPTS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    disabled={generating}
                    onClick={() => setTopic(chip)}
                    className="rounded-full border border-white/[0.08] bg-white/[0.05] px-3 py-1 text-[11px] font-medium text-stone-300 transition hover:border-white/20 hover:bg-white/[0.10] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#1a1816] p-1">
                {DURATIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    className={`rounded-lg px-3 py-1 text-xs font-bold tab-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                      duration === d ? "bg-white text-[#151413]" : "text-[#a8a29e] hover:text-white"
                    }`}
                  >
                    {d}s
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#1a1816] p-1">
                {TONES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTone(t)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                      tone === t ? "bg-[#cddc4b] text-[#151413]" : "text-[#a8a29e] hover:text-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setUsePresenter((p) => !p)}
                aria-pressed={usePresenter}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                  usePresenter ? "border-[#22c55e]/40 bg-[#22c55e]/15 text-[#86efac]" : "border-white/[0.08] bg-[#1a1816] text-[#a8a29e]"
                }`}
              >
                3D Voxel: {usePresenter ? "On" : "Off"}
              </button>

              <button
                type="button"
                onClick={() => setShowAdvanced((p) => !p)}
                className="ml-auto flex items-center gap-1 text-xs font-semibold text-[#a8a29e] transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
              >
                <span>Lanjutan</span>
                {showAdvanced ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              </button>
            </div>

            {showAdvanced && (
              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/[0.08] bg-[#1a1816] p-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#a8a29e]">Teks CTA Khusus</label>
                  <input
                    value={customCta}
                    onChange={(e) => setCustomCta(e.target.value)}
                    className="w-full rounded-lg border border-white/[0.10] bg-[#25221f] px-3 py-1.5 text-xs text-white outline-none focus:border-[#cddc4b]/60"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#a8a29e]">Target Kecepatan (kata/dtk)</label>
                  <input
                    type="number"
                    min="1.8"
                    max="2.5"
                    step="0.1"
                    value={targetPace}
                    onChange={(e) => setTargetPace(e.target.value)}
                    className="w-full rounded-lg border border-white/[0.10] bg-[#25221f] px-3 py-1.5 text-xs text-white tab-nums outline-none focus:border-[#cddc4b]/60"
                  />
                </div>
                <label className="flex cursor-pointer items-center justify-between rounded-lg border border-white/[0.08] bg-[#25221f] px-3 py-2 text-xs font-semibold text-stone-200 sm:mt-5">
                  <span>Paksa Hook Kontras</span>
                  <input
                    type="checkbox"
                    checked={forceHookContrast}
                    onChange={(e) => setForceHookContrast(e.target.checked)}
                    className="h-4 w-4 accent-[#cddc4b]"
                  />
                </label>
              </div>
            )}

            {errorMsg && (
              <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
                {errorMsg}
              </div>
            )}

            {generating ? (
              <div className="space-y-3 rounded-2xl border border-[#cddc4b]/25 bg-[#1a1816] p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-[#cddc4b]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{SKELETON_STEPS[stepIdx]}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {SKELETON_STEPS.map((label, i) => (
                    <div key={label} className={`h-1.5 rounded-full transition-colors ${i <= stepIdx ? "bg-[#cddc4b]" : "bg-white/10"}`} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-extrabold text-[#151413] shadow-lg transition hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Susun Storyboard
                </button>
              </div>
            )}
          </form>
        </section>

        <section className="panel p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Clapperboard className="h-4 w-4 text-stone-300" />
              <h3 className="text-base font-bold text-white">Draf Terbaru</h3>
            </div>
            <Link href="/projects" className="text-xs font-semibold text-[#cddc4b] transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] rounded">
              Lihat semua
            </Link>
          </div>

          {projects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 py-8 text-center text-xs text-[#a8a29e]">
              Belum ada proyek tersimpan. Mulai susun storyboard pertamamu di atas.
            </div>
          ) : (
            <div className="overflow-x-auto thin-scroll">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.07] text-[11px] font-semibold text-[#a8a29e]">
                    <th className="pb-3 font-medium">Proyek</th>
                    <th className="pb-3 font-medium">Adegan</th>
                    <th className="pb-3 font-medium">Durasi</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {projects.slice(0, 4).map((p: StoryboardProject) => (
                    <tr key={p.id} className="transition hover:bg-white/[0.03]">
                      <td className="py-3.5 pr-4">
                        <div className="text-sm font-semibold text-white">{p.title}</div>
                        <div className="text-[11px] text-[#a8a29e]">{p.aspect_ratio} • {p.tone}</div>
                      </td>
                      <td className="py-3.5 text-sm font-semibold text-stone-200 tab-nums">{p.scenes.length}</td>
                      <td className="py-3.5 text-sm font-semibold text-stone-200 tab-nums">
                        {getTotalDuration(p.scenes).toFixed(1)}s
                      </td>
                      <td className="py-3.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-200">
                          <span className="h-2 w-2 rounded-full" style={{ background: STATUS_DOT[p.status] }} />
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <Link
                          href={`/project/${p.id}`}
                          className="inline-flex rounded-lg bg-white/[0.06] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
                        >
                          Buka
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
