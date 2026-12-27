"use client";

import React, { useState } from "react";
import { Check, Copy, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { AppShell } from "@/components/editor/AppShell";
import { BANG_ZALO_PRESENTER_SPEC } from "@/lib/prompts";
import type { PresenterPose } from "@/types/storyboard";

const BRAND_TOKENS = [
  { name: "Rail Dark", token: "--bg-rail", hex: "#161514", role: "Sidebar icon-rail" },
  { name: "Canvas Espresso", token: "--bg-canvas", hex: "#201E1C", role: "Latar utama aplikasi" },
  { name: "Panel Surface", token: "--bg-panel", hex: "#2B2825", role: "Kartu & bento panel" },
  { name: "Warm White Ink", token: "--ink", hex: "#F7F6F2", role: "Teks utama" },
  { name: "Acid Lime", token: "--accent-lime", hex: "#CDDC4B", role: "Grafik, active state" },
  { name: "Sunset Orange", token: "--accent-orange", hex: "#F97316", role: "Aksen brand & badge" },
  { name: "Emerald Ready", token: "--accent-green", hex: "#22C55E", role: "Status siap render" },
  { name: "Caption Yellow", token: "--accent-highlight", hex: "#FDE047", role: "Pill kata aktif 9:16" },
];

const SAFE_ZONES = [
  { label: "Top Status Bar", value: "14%", note: "Kosongkan untuk jam & header Reels/TikTok" },
  { label: "Bottom Caption Zone", value: "18%", note: "Ruang aman di atas deskripsi & audio bar" },
  { label: "Right Action Rail", value: "12%", note: "Hindari ikon like, komen, share" },
  { label: "Camera Max Zoom", value: "≤ 1.08×", note: "Push-in halus tanpa shake" },
];

const PRESENTER_POSES: Array<{ id: PresenterPose; label: string; role: string }> = [
  { id: "idle_closed", label: "Idle Closed", role: "Jeda napas & opening" },
  { id: "talk_open", label: "Talk Open", role: "Lip-sync aktif bicara" },
  { id: "point_up", label: "Point Up", role: "Sorot kartu langkah UI" },
  { id: "thumbs_up_cta", label: "Thumbs Up CTA", role: "Payoff & penutup" },
];

// Diturunkan dari BANG_ZALO_PRESENTER_SPEC (prompts.ts) — satu sumber kebenaran,
// supaya tab "Taste & Brand" di editor dan halaman ini tidak pernah bisa beda teks.
const VOXEL_SPECS = BANG_ZALO_PRESENTER_SPEC.split("\n")
  .filter((line) => line.trim().startsWith("-"))
  .map((line) => line.replace(/^-\s*/, "").trim());

export default function TemplatesPage() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <AppShell title="Template & Taste Kit">
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <section className="xl:col-span-7 rounded-[24px] border border-white/[0.08] bg-[#2b2825] p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-[#cddc4b]" />
                  <h2 className="text-base font-bold text-[#f7f6f2]">Warm Espresso Charcoal Palette</h2>
                </div>
                <p className="mt-1 text-xs text-[#a8a29e]">
                  Token warna terkunci untuk konsistensi editor &amp; komponen UI.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyValue("all", BRAND_TOKENS.map((t) => `${t.token}: ${t.hex};`).join("\n"))
                }
                className="flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#161514] transition hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
              >
                {copiedKey === "all" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedKey === "all" ? "Tersalin" : "Salin Semua"}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {BRAND_TOKENS.map((item) => (
                <button
                  key={item.token}
                  type="button"
                  onClick={() => copyValue(item.token, item.hex)}
                  className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#201e1c]/70 p-2.5 text-left transition hover:border-white/[0.16] hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
                >
                  <span className="h-10 w-10 shrink-0 rounded-xl border border-white/15" style={{ backgroundColor: item.hex }} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-[#f7f6f2]">{item.name}</span>
                      <span className="font-mono text-[11px] font-semibold text-[#cddc4b] tabular-nums">
                        {copiedKey === item.token ? "Copied" : item.hex}
                      </span>
                    </div>
                    <div className="truncate text-[11px] text-[#a8a29e]">{item.role}</div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="xl:col-span-5 flex flex-col justify-between gap-4 rounded-[24px] border border-white/[0.08] bg-[#2b2825] p-5 sm:p-6">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#f97316]" />
                <h2 className="text-base font-bold text-[#f7f6f2]">Preset Safe Zone 9:16</h2>
              </div>
              <p className="mt-1 text-xs text-[#a8a29e]">
                Batas aman Reels/TikTok agar teks &amp; badge tidak tertutup UI platform.
              </p>

              <div className="mt-4 space-y-2.5">
                {SAFE_ZONES.map((z) => (
                  <div
                    key={z.label}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#201e1c]/65 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#f7f6f2]">{z.label}</div>
                      <div className="truncate text-[11px] text-[#a8a29e]">{z.note}</div>
                    </div>
                    <span className="shrink-0 rounded-lg bg-[#cddc4b]/15 px-2.5 py-1 text-xs font-bold text-[#cddc4b] tabular-nums">
                      {z.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#22c55e]/20 bg-[#22c55e]/10 px-3.5 py-2.5 text-[11px] text-[#86efac]">
              Latar utama: <strong>Warm Sunlit Office</strong> (kayu vertikal, tanaman, bokeh lembut, tanpa studio abu-abu kosong).
            </div>
          </section>
        </div>

        <section className="rounded-[24px] border border-white/[0.08] bg-[#2b2825] p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#fde047]" />
                <h2 className="text-base font-bold text-[#f7f6f2]">3D Voxel Presenter Spec — Bang Zalo</h2>
              </div>
              <p className="mt-1 text-xs text-[#a8a29e]">
                Karakter utama terkunci untuk menjaga konsistensi visual di setiap adegan.
              </p>
            </div>
            <span className="rounded-full border border-[#cddc4b]/35 bg-[#cddc4b]/10 px-3 py-1 text-[11px] font-bold text-[#cddc4b]">
              v1.0 • Locked
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <ul className="lg:col-span-4 space-y-2 rounded-2xl border border-white/[0.07] bg-[#201e1c]/65 p-4">
              {VOXEL_SPECS.map((spec) => (
                <li key={spec} className="flex items-start gap-2.5 text-xs leading-relaxed text-stone-200">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#cddc4b]" />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>

            <div className="lg:col-span-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PRESENTER_POSES.map((pose) => (
                <div key={pose.id} className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#201e1c]">
                  <div className="aspect-[3/4] w-full bg-[#2a2724] p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/presenter/${pose.id}.png`}
                      alt={pose.label}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="border-t border-white/[0.06] p-2.5">
                    <div className="truncate text-xs font-bold text-[#f7f6f2]">{pose.label}</div>
                    <div className="truncate text-[10px] text-[#a8a29e]">{pose.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
