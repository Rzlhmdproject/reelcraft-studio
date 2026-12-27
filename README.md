# ReelCraft Studio

Generator & editor storyboard video Reels vertikal 9:16 bertenaga Gemini — Next.js 16, TypeScript strict, Zustand, GSAP, Zod v4, tema **Warm Espresso Charcoal**.

## Menjalankan secara lokal

```bash
npm install
cp .env.example .env.local   # isi GEMINI_API_KEY kalau sudah punya
npm run dev
```

Buka `http://localhost:3000`. Tanpa `GEMINI_API_KEY`, fitur "Susun Storyboard" dan "Revisi AI" tetap jalan lewat **mode fallback lokal** deterministik (`buildLocalFallbackStoryboard` di `src/lib/gemini.ts`) — tidak error, hanya tidak memanggil Gemini sungguhan.

## Deploy ke Vercel

1. Push folder ini ke repo GitHub.
2. Import ke Vercel (framework terdeteksi otomatis sebagai Next.js).
3. Di Project Settings → Environment Variables, tambahkan `GEMINI_API_KEY`.
4. Deploy. `npm install` dan `next build` dijalankan otomatis oleh Vercel.

> Catatan versi: `package.json` memakai pin `^16`/`^19`/`^4` untuk Next.js/React/Tailwind/Zod. Kalau versi persis tidak tersedia saat `npm install` (karena rilis terbaru bergerak cepat), longgarkan pin di `package.json` ke versi stabil terbaru yang ada.

## Struktur

```
src/
  app/            - routing Next.js (Studio Overview, Proyek Saya, Template, Aset, Pengaturan, Editor /project/[id], 3 API route)
  components/editor/ - Sidebar, TopBar, CommandPalette, StagePreview916, TimelineDock, ExportModal, LeftPane (4 tab)
  lib/            - prompts Gemini, demoProject (data awal), gemini.ts (client + fallback), ffmpeg script generator, dll.
  store/          - Zustand (persist ke localStorage), semua state proyek/scene/undo-redo
  types/          - storyboard.ts: satu sumber kebenaran skema Zod (SELALU rujuk file ini kalau ragu bentuk data)
```

## Apa yang sudah berfungsi penuh
- Generate storyboard baru (atau fallback lokal) dari halaman utama, tersimpan ke Zustand + localStorage (persist).
- Editor `/project/[id]`: playback 9:16 dengan GSAP (5 jenis camera move termasuk rack-focus-dof), caption kata-per-kata, 4 varian kartu overlay, timeline multi-track, undo/redo, Command Palette (⌘K), Export (JSON / skrip FFmpeg / adapter render).
- Revisi satu scene via Gemini (`/api/revise-scene`), tervalidasi Zod sebelum masuk store.
- Memilih BGM di halaman Aset langsung menyetel `bgm_track_id` proyek aktif.
- Model Gemini default dipilih di Pengaturan, tersimpan ke store, benar-benar dipakai saat generate.

## Keterbatasan yang disengaja (belum di-deploy sebagai fitur nyata)
- **Render MP4 sungguhan belum ada** — `renderWorkerAdapter.ts` hanya interface + stub `isAvailable: false`. Menyambungkannya ke worker (HyperFrames/Playwright+FFmpeg) adalah pekerjaan terpisah di luar scope ini.
- **Gambar presenter di `public/presenter/*.png` adalah placeholder silhouette**, bukan artwork voxel "Bang Zalo" asli — ganti dengan aset render sungguhan begitu tersedia (nama file & path sudah final, tinggal timpa).
- Preset FPS ekspor di halaman Pengaturan masih state lokal (belum ditulis ke proyek), jadi belum memengaruhi angka fps yang tampil di modal Export — follow-up kecil kalau dibutuhkan.
- Upload voiceover di halaman Aset baru menyimpan daftar file di memori tab tersebut (belum terhubung ke scene/project mana pun).
