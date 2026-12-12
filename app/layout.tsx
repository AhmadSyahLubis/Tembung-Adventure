import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./game-screens.css";

const displayFont = localFont({
  src: "./fonts/barlow-condensed-black.ttf",
  variable: "--font-title",
  weight: "900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tembung Adventure",
  description: "Pilih satu dari lima jagoan dan hadapi sepuluh bos dalam dua musim, dari Simpang Beo sampai Gudang Rantai.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={displayFont.variable}>
      {/* ColorZilla can add an attribute to body before React hydrates. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
