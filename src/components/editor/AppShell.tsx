"use client";

import React, { useEffect, useState } from "react";
import { Sidebar } from "@/components/editor/Sidebar";
import { TopBar } from "@/components/editor/TopBar";
import { CommandPalette } from "@/components/editor/CommandPalette";
import { useStudioStore } from "@/store/useStudioStore";

interface AppShellProps {
  title: string;
  children: React.ReactNode;
}

export function AppShell({ title, children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const projects = useStudioStore((s) => s.projects);
  const activeProjectId = projects[0]?.id ?? "demo-atur-gaji";

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen bg-[#161514] text-[#f7f6f2]">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((prev) => !prev)} activeProjectId={activeProjectId} />

      <div className="flex min-w-0 flex-1 flex-col bg-[#201e1c]">
        <TopBar mode="page" title={title} onOpenCommandPalette={() => setPaletteOpen(true)} />
        <main className="mx-auto w-full max-w-[1360px] flex-1 p-5 sm:p-7">{children}</main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        projects={projects.map((p) => ({ id: p.id, title: p.title }))}
      />
    </div>
  );
}
