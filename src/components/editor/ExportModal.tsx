"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Download, Film, Terminal, X } from "lucide-react";
import type { StoryboardProject } from "@/types/storyboard";
import { generateFfmpegAudioScript } from "@/lib/ffmpegScriptGenerator";

interface ExportModalProps {
  open: boolean;
  project: StoryboardProject;
  exportFps?: "24" | "30";
  onClose: () => void;
}

type ExportTab = "json" | "ffmpeg" | "mp4";

export function ExportModal({ open, project, exportFps = "30", onClose }: ExportModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<ExportTab>("json");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const jsonContent = useMemo(() => JSON.stringify(project, null, 2), [project]);
  const ffmpegContent = useMemo(() => generateFfmpegAudioScript(project), [project]);

  const copyContent = (content: string) => {
    navigator.clipboard
      ?.writeText(content)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {});
  };

  const downloadFile = (name: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 400);
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="m-auto w-full max-w-[720px] rounded-[24px] border border-white/[0.12] bg-[#24211e] p-0 text-[#f7f6f2] shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
        <div>
          <h2 className="text-base font-bold text-white">Export &amp; Render</h2>
          <p className="text-xs text-[#a8a29e]">
            {project.title} • {project.scenes.length} adegan
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal"
          className="flex h-8 w-8 items-center justify-center rounded-xl text-[#a8a29e] transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex gap-6 border-b border-white/[0.08] px-6">
        {[
          { id: "json", label: "Production Pack (JSON)" },
          { id: "ffmpeg", label: "FFmpeg Audio Script" },
          { id: "mp4", label: "Render MP4 (Adapter Ready)" },
        ].map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id as ExportTab)}
              className={`border-b-2 py-3 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                active ? "border-[#cddc4b] text-white" : "border-transparent text-[#a8a29e] hover:text-stone-200"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="p-6">
        {tab === "json" && (
          <div className="space-y-3">
            <pre className="max-h-[340px] overflow-auto rounded-2xl border border-white/[0.08] bg-[#161514] p-4 font-mono text-[11px] leading-relaxed text-stone-200 thin-scroll">
              {jsonContent}
            </pre>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => copyContent(jsonContent)}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-bold text-white transition hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#22c55e]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Disalin" : "Salin JSON"}
              </button>
              <button
                type="button"
                onClick={() => downloadFile(`${project.id}-production-pack.json`, jsonContent, "application/json")}
                className="flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-extrabold text-[#151413] transition hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
              >
                <Download className="h-3.5 w-3.5" />
                Unduh .JSON
              </button>
            </div>
          </div>
        )}

        {tab === "ffmpeg" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs text-[#a8a29e]">
              <Terminal className="h-3.5 w-3.5 text-[#cddc4b]" />
              <span>
                Normalisasi EBU R128 (`loudnorm={project.target_lufs} LUFS`), sidechain BGM ducking, dan mixing SFX `adelay`.
              </span>
            </div>
            <pre className="max-h-[340px] overflow-auto rounded-2xl border border-white/[0.08] bg-[#161514] p-4 font-mono text-[11px] leading-relaxed text-[#cddc4b] thin-scroll">
              {ffmpegContent}
            </pre>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => copyContent(ffmpegContent)}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-bold text-white transition hover:bg-white/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#22c55e]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Disalin" : "Salin Script"}
              </button>
              <button
                type="button"
                onClick={() => downloadFile(`${project.id}-audio-mix.sh`, ffmpegContent, "text/x-shellscript")}
                className="flex items-center gap-1.5 rounded-full bg-white px-5 py-2 text-xs font-extrabold text-[#151413] transition hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
              >
                <Download className="h-3.5 w-3.5" />
                Unduh .SH
              </button>
            </div>
          </div>
        )}

        {tab === "mp4" && (
          <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#1b1917] p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#cddc4b]/15 text-[#cddc4b]">
                <Film className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Modular `renderWorkerAdapter` Siap Dihubungkan</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#a8a29e]">
                  Antarmuka worker render terpisah untuk menghubungkan pipeline HyperFrames / Playwright + FFmpeg tanpa mengubah komponen UI editor.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
                <div className="text-[10px] font-bold uppercase text-[#a8a29e]">Resolusi</div>
                <div className="mt-1 text-sm font-bold text-white tab-nums">1080 × 1920</div>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
                <div className="text-[10px] font-bold uppercase text-[#a8a29e]">Frame Rate</div>
                <div className="mt-1 text-sm font-bold text-white tab-nums">{exportFps} fps</div>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
                <div className="text-[10px] font-bold uppercase text-[#a8a29e]">Status Worker</div>
                <div className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#22c55e]">
                  <span className="h-2 w-2 rounded-full bg-[#22c55e]" />
                  Adapter Ready
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div aria-live="polite" role="status" className="sr-only">
        {copied ? "Konten berhasil disalin ke clipboard" : ""}
      </div>
    </dialog>
  );
}
