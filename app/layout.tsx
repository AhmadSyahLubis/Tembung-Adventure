import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gema Tembung — Pixel Brawler Cerita",
  description: "Pilih satu dari empat pahlawan, lewati tiga wave dan bos di lima stage dari Simpang Beo hingga Kualanamu.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      {/* ColorZilla can add an attribute to body before React hydrates. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
