"use client";

import React, { useState } from "react";
import { CheckCircle2, Cpu, Loader2, Sliders, XCircle } from "lucide-react";
import { AppShell } from "@/components/editor/AppShell";
import { useStudioStore } from "@/store/useStudioStore";

type HealthState = "idle" | "checking" | "ok" | "fallback";

// Harus tetap sinkron dengan `allowed` di src/lib/gemini.ts (resolveModel) —
// kalau menambah opsi di sini, tambahkan juga di allowed set-nya.
const MODEL_OPTIONS = [
  { id: "gemini-4-hydrogen", label: "Gemini 4 Hydrogen (Cepat & Efisien)" },
  { id: "gemini-4-neon", label: "Gemini 4 Neon (Kualitas Skrip Tinggi)" },
  { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash Lite (Hemat Kuota)" },
];

export default function SettingsPage() {
  const defaultModel = useStudioStore((s) => s.defaultModel);
  const setDefaultModel = useStudioStore((s) => s.setDefaultModel);

  const [lufsTarget, setLufsTarget] = useState(-16);
  const [bgmDuckDb, setBgmDuckDb] = useState(-24);
  const [exportFps, setExportFps] = useState<"24" | "30">("30");
  const [health, setHealth] = useState<HealthState>("idle");
  const [healthMsg, setHealthMsg] = useState("");
  const [savedToast, setSavedToast] = useState(false);

  const testGemini = async () => {
    setHealth("checking");
    setHealthMsg("");
    try {
      const res = await fetch("/api/health-gemini");
      const data = (await res.json()) as { ok?: boolean; configured?: boolean; message?: string };
      if (res.ok && data.configured) {
        setHealth("ok");
        setHealthMsg(data.message ?? "Koneksi Gemini API aktif.");
      } else {
        setHealth("fallback");
        setHealthMsg(data.message ?? "GEMINI_API_KEY belum terpasang — mode fallback lokal aktif.");
      }
    } catch {
      setHealth("fallback");
      setHealthMsg("Tidak dapat menghubungi endpoint /api/health-gemini.");
    }
  };

  const handleSave = () => {
    // Preferensi default model disimpan lewat Zustand (persist), bukan localStorage
    // terpisah — supaya ada satu mekanisme persistensi saja untuk seluruh app.
    try {
      localStorage.setItem(
        "reelcraft_audio_export_prefs_v1",
        JSON.stringify({ lufsTarget, bgmDuckDb, exportFps })
      );
    } catch {
      // ignore storage errors
    }
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <AppShell title="Pengaturan API & Render">
      <div className="mx-auto max-w-3xl space-y-5">
        <section className="rounded-[24px] border border-white/[0.08] bg-[#2b2825] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-[#cddc4b]" />
                <h2 className="text-base font-bold text-[#f7f6f2]">Status Google Gemini API</h2>
              </div>
              <p className="mt-1 text-xs text-[#a8a29e]">
                Kunci dibaca aman dari variabel lingkungan .env.local di server.
              </p>
            </div>
            <button
              type="button"
              onClick={testGemini}
              disabled={health === "checking"}
              className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#161514] transition hover:bg-stone-100 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
            >
              {health === "checking" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Uji Koneksi
            </button>
          </div>

          {health !== "idle" && (
            <div
              role="status"
              className={`mt-4 flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                health === "ok"
                  ? "border-[#22c55e]/25 bg-[#22c55e]/10 text-[#86efac]"
                  : "border-[#f97316]/25 bg-[#f97316]/10 text-[#fdba74]"
              }`}
            >
              {health === "ok" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : health === "checking" ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{health === "checking" ? "Menguji koneksi..." : healthMsg}</span>
            </div>
          )}

          <div className="mt-5">
            <label htmlFor="defaultModel" className="mb-1.5 block text-xs font-bold text-stone-300">
              Model Default Generator Storyboard
            </label>
            <select
              id="defaultModel"
              value={defaultModel}
              onChange={(e) => setDefaultModel(e.target.value)}
              className="w-full rounded-xl border border-white/[0.10] bg-[#201e1c] px-3 py-2.5 text-xs font-semibold text-[#f7f6f2] outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
            >
              {MODEL_OPTIONS.map((m) => (
                <option key={m.id} value={m.id} className="bg-[#201e1c]">
                  {m.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[11px] text-[#a8a29e]">
              Dipakai sebagai field <code>model</code> saat memanggil /api/generate-storyboard dari halaman Studio Overview.
            </p>
          </div>
        </section>

        <section className="space-y-4 rounded-[24px] border border-white/[0.08] bg-[#2b2825] p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-[#f97316]" />
            <h2 className="text-base font-bold text-[#f7f6f2]">Preset Audio &amp; Ekspor MP4</h2>
          </div>
          <p className="text-[11px] text-[#a8a29e]">
            Preset ini jadi nilai awal saat storyboard baru dibuat; durasi, LUFS, dan ducking tetap
            bisa diubah per-scene di tab Audio editor.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-white/[0.07] bg-[#201e1c]/65 p-3.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-stone-300">Target Loudness</span>
                <span className="text-[#cddc4b] tabular-nums">{lufsTarget.toFixed(1)} LUFS</span>
              </div>
              <input
                type="range"
                min={-18}
                max={-13}
                step={0.5}
                value={lufsTarget}
                onChange={(e) => setLufsTarget(Number(e.target.value))}
                className="mt-2.5 w-full accent-[#cddc4b]"
              />
            </div>

            <div className="rounded-xl border border-white/[0.07] bg-[#201e1c]/65 p-3.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-stone-300">BGM Ducking</span>
                <span className="text-[#cddc4b] tabular-nums">{bgmDuckDb} dB</span>
              </div>
              <input
                type="range"
                min={-30}
                max={-14}
                step={1}
                value={bgmDuckDb}
                onChange={(e) => setBgmDuckDb(Number(e.target.value))}
                className="mt-2.5 w-full accent-[#cddc4b]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#a8a29e]">Frame Rate Ekspor:</span>
              {(["24", "30"] as const).map((fps) => (
                <button
                  key={fps}
                  type="button"
                  onClick={() => setExportFps(fps)}
                  className={`rounded-lg border px-3 py-1 text-xs font-bold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                    exportFps === fps
                      ? "border-[#cddc4b] bg-[#cddc4b]/15 text-[#cddc4b]"
                      : "border-white/[0.08] bg-[#201e1c] text-[#a8a29e]"
                  }`}
                >
                  {fps} fps
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSave}
              className="rounded-full bg-[#cddc4b] px-5 py-2 text-xs font-extrabold text-[#161514] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
            >
              {savedToast ? "Tersimpan!" : "Simpan Pengaturan"}
            </button>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
