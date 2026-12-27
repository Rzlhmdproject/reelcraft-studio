"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Copy, LayoutGrid, List, Plus, Search, Trash2 } from "lucide-react";
import { AppShell } from "@/components/editor/AppShell";
import { useStudioStore } from "@/store/useStudioStore";
import { getTotalDuration, type ProjectStatus } from "@/types/storyboard";
import { STATUS_COLOR } from "@/lib/status-colors";

const STATUS_FILTERS: Array<"Semua" | ProjectStatus> = [
  "Semua",
  "Draft",
  "Revisi",
  "Siap Render",
  "Selesai",
];

export default function ProjectsPage() {
  const projects = useStudioStore((s) => s.projects);
  const updateProject = useStudioStore((s) => s.updateProject);
  const duplicateProject = useStudioStore((s) => s.duplicateProject);
  const deleteProject = useStudioStore((s) => s.deleteProject);

  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [statusFilter, setStatusFilter] = useState<"Semua" | ProjectStatus>("Semua");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2200);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const matchStatus = statusFilter === "Semua" || p.status === statusFilter;
      const matchSearch =
        !q || p.title.toLowerCase().includes(q) || p.tone.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [projects, statusFilter, search]);

  const changeStatus = (id: string, title: string, status: ProjectStatus) => {
    updateProject(id, { status });
    flashNotice(`Status "${title}" diperbarui.`);
  };

  return (
    <AppShell title="Proyek Saya">
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-white/[0.08] bg-[#2b2825] p-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_FILTERS.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                  statusFilter === st
                    ? "bg-white text-[#151413]"
                    : "text-[#a8a29e] hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#a8a29e]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari proyek..."
                className="w-44 rounded-xl border border-white/[0.08] bg-[#1a1816] py-1.5 pl-8 pr-3 text-xs text-[#f7f6f2] placeholder-[#78716c] outline-none focus:border-[#cddc4b]/60 sm:w-56"
              />
            </div>

            <div className="flex items-center rounded-xl border border-white/[0.08] bg-[#1a1816] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-label="Tampilan tabel"
                className={`rounded-lg p-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                  viewMode === "table" ? "bg-white/[0.12] text-white" : "text-[#a8a29e] hover:text-white"
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Tampilan grid"
                className={`rounded-lg p-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b] ${
                  viewMode === "grid" ? "bg-white/[0.12] text-white" : "text-[#a8a29e] hover:text-white"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
            </div>

            <Link
              href="/#composer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#151413] transition hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
            >
              <Plus className="h-3.5 w-3.5" />
              Proyek Baru
            </Link>
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className="rounded-xl border border-[#cddc4b]/30 bg-[#cddc4b]/10 px-4 py-2 text-xs font-semibold text-[#cddc4b]"
          >
            {notice}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-white/10 bg-[#2b2825]/60 px-6 py-16 text-center">
            <div className="text-sm font-bold text-white">Tidak ada proyek yang cocok</div>
            <p className="mt-1 text-xs text-[#a8a29e]">
              Ubah filter status atau kata kunci pencarian, atau buat storyboard baru.
            </p>
            <Link
              href="/#composer"
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#151413] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
            >
              <Plus className="h-3.5 w-3.5" />
              Buat Proyek Baru
            </Link>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between rounded-[22px] border border-white/[0.08] bg-gradient-to-b from-[#36322e]/90 to-[#2a2724]/95 p-4 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)]"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-black/30 px-2.5 py-0.5 text-[10px] font-semibold text-stone-200">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_COLOR[p.status] }} />
                      {p.status}
                    </span>
                    <span className="text-[11px] font-semibold text-[#a8a29e] tabular-nums">
                      {getTotalDuration(p.scenes).toFixed(1)}s
                    </span>
                  </div>
                  <Link
                    href={`/project/${p.id}`}
                    className="block text-sm font-bold text-white transition hover:text-[#cddc4b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
                  >
                    {p.title}
                  </Link>
                  <p className="mt-1 text-[11px] text-[#a8a29e]">
                    {p.scenes.length} adegan • {p.aspect_ratio} • {p.tone}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                  <select
                    aria-label={`Ubah status ${p.title}`}
                    value={p.status}
                    onChange={(e) => changeStatus(p.id, p.title, e.target.value as ProjectStatus)}
                    className="rounded-lg border border-white/[0.08] bg-[#1a1816] px-2 py-1 text-[11px] font-semibold text-stone-200 outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
                  >
                    {(["Draft", "Revisi", "Siap Render", "Selesai"] as ProjectStatus[]).map((s) => (
                      <option key={s} value={s} className="bg-[#2b2825]">
                        {s}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Duplikat"
                      onClick={() => {
                        duplicateProject(p.id);
                        flashNotice(`"${p.title}" diduplikat.`);
                      }}
                      className="rounded-lg p-1.5 text-[#a8a29e] transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Hapus"
                      onClick={() => {
                        deleteProject(p.id);
                        flashNotice(`"${p.title}" dihapus.`);
                      }}
                      className="rounded-lg p-1.5 text-[#a8a29e] transition hover:bg-rose-500/15 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-[24px] border border-white/[0.08] bg-gradient-to-b from-[#36322e]/90 to-[#2a2724]/95 p-5 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/[0.07] text-[11px] font-semibold text-[#a8a29e]">
                    <th className="pb-3 font-medium">Proyek</th>
                    <th className="pb-3 font-medium">Durasi</th>
                    <th className="pb-3 font-medium">Adegan</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filtered.map((p) => (
                    <tr key={p.id} className="transition hover:bg-white/[0.03]">
                      <td className="py-3.5 pr-4">
                        <Link
                          href={`/project/${p.id}`}
                          className="text-sm font-semibold text-white transition hover:text-[#cddc4b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
                        >
                          {p.title}
                        </Link>
                        <div className="text-[11px] text-[#a8a29e]">
                          {p.aspect_ratio} • {p.tone}
                        </div>
                      </td>
                      <td className="py-3.5 text-sm font-semibold text-stone-200 tabular-nums">
                        {getTotalDuration(p.scenes).toFixed(1)}s
                      </td>
                      <td className="py-3.5 text-sm font-semibold text-stone-200 tabular-nums">
                        {p.scenes.length}
                      </td>
                      <td className="py-3.5">
                        <select
                          aria-label={`Ubah status ${p.title}`}
                          value={p.status}
                          onChange={(e) => changeStatus(p.id, p.title, e.target.value as ProjectStatus)}
                          className="rounded-lg border border-white/[0.08] bg-[#1a1816] px-2.5 py-1 text-xs font-semibold text-stone-200 outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
                        >
                          {(["Draft", "Revisi", "Siap Render", "Selesai"] as ProjectStatus[]).map((s) => (
                            <option key={s} value={s} className="bg-[#2b2825]">
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/project/${p.id}`}
                            className="rounded-lg bg-white/[0.06] px-2.5 py-1 text-xs font-bold text-white transition hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
                          >
                            Buka
                          </Link>
                          <button
                            type="button"
                            title="Duplikat"
                            onClick={() => {
                              duplicateProject(p.id);
                              flashNotice(`"${p.title}" diduplikat.`);
                            }}
                            className="rounded-lg p-1.5 text-[#a8a29e] transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Hapus"
                            onClick={() => {
                              deleteProject(p.id);
                              flashNotice(`"${p.title}" dihapus.`);
                            }}
                            className="rounded-lg p-1.5 text-[#a8a29e] transition hover:bg-rose-500/15 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cddc4b]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
