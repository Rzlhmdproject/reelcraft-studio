import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "ReelCraft Studio — AI Vertical Video Studio",
  description:
    "Susun storyboard, edit adegan, dan ekspor video Reels 9:16 siap render dengan presenter AI Bang Zalo.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="bg-[var(--bg-canvas)] text-[var(--ink)] antialiased">
        {children}
      </body>
    </html>
  );
}
