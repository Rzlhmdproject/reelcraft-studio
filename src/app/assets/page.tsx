"use client";

import React, { useState } from "react";
import { Music, Play, Trash2, UploadCloud, Volume2 } from "lucide-react";
import { AppShell } from "@/components/editor/AppShell";
import { BGM_LIBRARY } from "@/lib/demoProject";
import { playSfxPreview } from "@/lib/audioPreview";
import { useStudioStore } from "@/store/useStudioStore";
import type { SfxType } from "@/types/storyboard";

interface UploadedAudio {
  id: string;
  name: string;
  sizeMb: string;
}

const SFX_CARDS: Array<{ type: SfxType; label: string; accent: string; usage: string }> = [
  { type: "pop", label: "Pop", accent: "#cddc4b", usage: "Muncul kartu & badge UI" },
  { type: "click", label: "Click", accent: "#38bdf8", usage: "Aksi kursor & tombol" },
  { type: "whoosh", label: "Whoosh", accent: "#f97316", usage: "Cut & whip-pan adegan" },
  { type: "chime", label: "Chime", accent: "#22c55e", usage: "Payoff & CTA penutup" },
];

export default function AssetsPage() {
  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = useStudioStore((s) => s.activeProjectId);
  const updateProject = useStudioStore((s) => s.updateProject);
  const activeProject = projects.find((p) => p.id === activeProjectId) ?? projects[0];

  const [uploads, setUploads] = useState<UploadedAudio[]>([]);
  const [lastSfx, setLastSfx] = useState<SfxType | null>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    const mapped = files.map((f) => ({
      id: `vo-${Date.now()}-${f.name}`,
      name: f.name,
      sizeMb: (f.size / (1024 * 1024)).toFixed(2),
    }));
    setUploads((prev) => [...mapped, ...prev]);
    e.target.value = "";
  };

  const triggerSfx = (type: SfxType) => {
    playSfxPreview(type);
    setLastSfx(type);
  };

  const selectBgm = (trackId: string) => {
    if (!activeProject) return;
    updateProject(activeProject.id, { bgm_track_id: trackId });
  };

  return (
    <AppShell title="Aset & Audio">
      <div className="space-y-5">
        <section className="rounded-[24px] border border-white/[0.08] bg-[#2b2825] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#f7f6f2]">Voiceover Kustom</h2>
              <p className="mt-1 text-xs text-[#a8a29e]">
                Unggah file .wav, .mp3, atau .m4a untuk sinkronisasi caption &amp; ducking.
                Tahap ini hanya menampilkan daftar — hubungkan ke scene dari tab Audio di editor.
              </p>
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#161514] transition hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]">
              <UploadCloud className="h-4 w-4" />
              Unggah Audio
              <input type="file" accept=".wav,.mp3,.m4a,audio/*" multiple onChange={handleUpload} className="hidden" />
            </label>
          </div>

          <div className="mt-4">
            {uploads.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#201e1c]/60 px-4 py-8 text-center text-xs text-[#a8a29e]">
                Belum ada file voiceover diunggah pada sesi ini.
              </div>
            ) : (
              <ul className="space-y-2">
                {uploads.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#201e1c]/70 px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#cddc4b]/15 text-[#cddc4b]">
                        <Volume2 className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-[#f7f6f2]">{item.name}</div>
                        <div className="text-[11px] text-[#a8a29e] tabular-nums">{item.sizeMb} MB</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setUploads((prev) => prev.filter((u) => u.id !== item.id))}
                      aria-label={`Hapus ${item.name}`}
                      className="rounded-lg p-1.5 text-[#a8a29e] transition hover:bg-red-500/15 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <section className="lg:col-span-6 rounded-[24px] border border-white/[0.08] bg-[#2b2825] p-5 sm:p-6">
            <h2 className="text-base font-bold text-[#f7f6f2]">Papan SFX Sintetis</h2>
            <p className="mt-1 text-xs text-[#a8a29e]">Audition langsung via Web Audio API tanpa aset eksternal.</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {SFX_CARDS.map((sfx) => {
                const active = lastSfx === sfx.type;
                return (
                  <button
                    key={sfx.type}
                    type="button"
                    onClick={() => triggerSfx(sfx.type)}
                    className={`rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                      active ? "border-[#cddc4b]/50 bg-[#cddc4b]/10" : "border-white/[0.07] bg-[#201e1c]/65 hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold" style={{ color: sfx.accent }}>
                        {sfx.label}
                      </span>
                      <Play className="h-3.5 w-3.5 text-[#a8a29e]" />
                    </div>
                    <div className="mt-1 text-[11px] text-[#a8a29e]">{sfx.usage}</div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="lg:col-span-6 rounded-[24px] border border-white/[0.08] bg-[#2b2825] p-5 sm:p-6">
            <h2 className="text-base font-bold text-[#f7f6f2]">Pustaka BGM (Sidechain Ready)</h2>
            <p className="mt-1 text-xs text-[#a8a29e]">
              Memilih track di sini langsung menyetel <code>bgm_track_id</code> proyek yang sedang aktif
              ({activeProject?.title ?? "—"}).
            </p>
            <div className="mt-4 space-y-2.5">
              {BGM_LIBRARY.map((track) => {
                const selected = activeProject?.bgm_track_id === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => selectBgm(track.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                      selected ? "border-[#cddc4b]/50 bg-[#cddc4b]/10" : "border-white/[0.07] bg-[#201e1c]/65 hover:bg-white/[0.05]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.07] text-[#f97316]">
                        <Music className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-[#f7f6f2]">{track.name}</div>
                        <div className="truncate text-[11px] text-[#a8a29e]">
                          {track.mood} • {track.bpm} BPM
                        </div>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        selected ? "bg-[#cddc4b] text-[#161514]" : "bg-white/[0.06] text-[#a8a29e]"
                      }`}
                    >
                      {selected ? "Aktif" : "Pilih"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
