import type { FighterId } from "./combat";

export type FighterDefinition = {
  id: FighterId;
  name: string;
  epithet: string;
  origin: string;
  element: string;
  color: number;
  accent: string;
  accentRgb: number;
  hp: number;
  speed: number;
  portrait: string;
  special1: { name: string; damage: number; range: number; cooldown: number; duration: number };
  special2: { name: string; damage: number; range: number; cooldown: number; duration: number };
  special3: { name: string; damage: number; range: number; cooldown: number; duration: number };
  ultimate: { name: string; damage: number; range: number; duration: number };
};

export const fighters: Record<FighterId, FighterDefinition> = {
  raka: {
    id: "raka", name: "Ahmad", epithet: "Bara dari Tembung", origin: "Tembung", element: "Api",
    color: 0x9e3d29, accent: "#ff8b45", accentRgb: 0xff8b45, hp: 100, speed: 235,
    portrait: "/game/fighters/raka-bara.png",
    special1: { name: "Tinju Bara", damage: 12, range: 108, cooldown: 4, duration: 0.42 },
    special2: { name: "Luncur Pijar", damage: 15, range: 115, cooldown: 8, duration: 0.54 },
    special3: { name: "Sembur Bara", damage: 18, range: 130, cooldown: 8, duration: 0.66 },
    ultimate: { name: "Lingkar Bara", damage: 32, range: 135, duration: 0.88 },
  },
  nala: {
    id: "nala", name: "Dinda", epithet: "Arus Lau Dendang", origin: "Lau Dendang", element: "Air",
    color: 0x217b85, accent: "#67d9e4", accentRgb: 0x67d9e4, hp: 95, speed: 210,
    portrait: "/game/fighters/nala-ombak.png",
    special1: { name: "Arus Datar", damage: 10, range: 290, cooldown: 5, duration: 0.5 },
    special2: { name: "Tirai Air", damage: 0, range: 0, cooldown: 10, duration: 0.48 },
    special3: { name: "Pusaran Parit", damage: 13, range: 190, cooldown: 8, duration: 0.69 },
    ultimate: { name: "Arus Balik", damage: 28, range: 185, duration: 0.88 },
  },
  bima: {
    id: "bima", name: "Anggi", epithet: "Penjaga Pajak Gambir", origin: "Pajak Gambir", element: "Tanah",
    color: 0x746b39, accent: "#d2b071", accentRgb: 0xd2b071, hp: 120, speed: 160,
    portrait: "/game/fighters/bima-tanah.png",
    special1: { name: "Retak Tanah", damage: 14, range: 150, cooldown: 6, duration: 0.52 },
    special2: { name: "Teguh", damage: 0, range: 0, cooldown: 12, duration: 0.48 },
    special3: { name: "Dorong Batu", damage: 17, range: 130, cooldown: 8, duration: 0.67 },
    ultimate: { name: "Gempa Gambir", damage: 34, range: 160, duration: 0.95 },
  },
  sari: {
    id: "sari", name: "Yoga", epithet: "Sinyal Batang Kuis", origin: "Batang Kuis", element: "Petir",
    color: 0xc8a12c, accent: "#9ae8ff", accentRgb: 0x9ae8ff, hp: 90, speed: 240,
    portrait: "/game/fighters/yoga-kilat.png",
    special1: { name: "Sambar Garis", damage: 11, range: 330, cooldown: 5, duration: 0.4 },
    special2: { name: "Langkah Tegangan", damage: 0, range: 0, cooldown: 8, duration: 0.3 },
    special3: { name: "Sambar Langit", damage: 16, range: 240, cooldown: 9, duration: 0.64 },
    ultimate: { name: "Jaring Kilat", damage: 29, range: 260, duration: 0.78 },
  },
  fatih: {
    id: "fatih", name: "Fatih", epithet: "Angin dari Kualanamu", origin: "Kualanamu", element: "Angin",
    color: 0x386d58, accent: "#b2ed9b", accentRgb: 0xb2ed9b, hp: 92, speed: 248,
    portrait: "/game/fighters/fatih-angin.png",
    special1: { name: "Hembus Samping", damage: 11, range: 192, cooldown: 5, duration: 0.43 },
    special2: { name: "Putar Angin", damage: 13, range: 123, cooldown: 7, duration: 0.53 },
    special3: { name: "Tarik Pusaran", damage: 10, range: 217, cooldown: 8, duration: 0.64 },
    ultimate: { name: "Langit Berputar", damage: 27, range: 236, duration: 0.85 },
  },
};

export const fighterOrder: FighterId[] = ["raka", "sari", "bima", "nala", "fatih"];

export const bosses = [
  { name: "Bang Peluit", title: "Penguasa Simpang", element: "Angin", image: "/game/enemies/boss-peluit.png", color: 0xffb35c, move: "Tiupan Peluit", line: "Mau lewat? Izin dulu sama aku, bah!" },
  { name: "Si Rawa", title: "Penjaga Kanal", element: "Air", image: "/game/enemies/boss-rawa.png", color: 0x70d5cf, move: "Pusaran Kanal", line: "Coba kau lewat kalau berani." },
  { name: "Guntur Kabel", title: "Pengacau Tembung", element: "Petir", image: "/game/enemies/boss-kabel.png", color: 0xf9df70, move: "Sengat Kabel", line: "Sekali kusentuh, gelap semua jalan ini!" },
  { name: "Damar Peti", title: "Preman Pasar", element: "Tanah", image: "/game/enemies/boss-peti.png", color: 0xd9a86a, move: "Hantam Peti", line: "Mau buka lapak? Bayar dulu!" },
  { name: "Arga Gema", title: "Sumber Gema", element: "Gema", image: "/game/enemies/boss-gema.png", color: 0xc897ed, move: "Gelombang Gema", line: "Biar makin ribut satu jalan ini!" },
] as const;

export const stages = [
  { name: "Simpang Beo", place: "Lau Dendang", time: "Sore", enemyCrew: "peluit", image: "/game/stages/simpang-beo.png", story: "Bang Peluit dan anak buahnya bikin orang susah lewat dekat tugu beo." },
  { name: "Lau Dendang", place: "Jalur air", time: "Senja", enemyCrew: "rawa", image: "/game/stages/lau-dendang.png", story: "Si Rawa bikin kanal naik. Warga jadi tak bisa menyeberang." },
  { name: "Tembung", place: "Jalan besar", time: "Malam hujan", enemyCrew: "kabel", image: "/game/stages/tembung.png", story: "Guntur Kabel bikin lampu jalan mati hidup. Cari dia sebelum makin kacau." },
  { name: "Pajak Gambir", place: "Pasar", time: "Pagi", enemyCrew: "peti", image: "/game/stages/pajak-gambir.png", story: "Damar Peti minta uang dari pedagang dan menutup lapak dengan peti." },
  { name: "Kualanamu", place: "Batang Kuis", time: "Menjelang malam", enemyCrew: "gema", image: "/game/stages/kualanamu.png", story: "Arga Gema memasang speaker di jalan menuju Kualanamu. Cari alat terakhirnya." },
] as const;

export const endings: Record<FighterId, string> = {
  raka: "Ahmad kembali ke bengkel. Untuk pertama kalinya malam itu, lampu menyala tanpa berkedip.",
  nala: "Dinda menyeberangi Lau Dendang saat fajar. Jalur pulang kembali tenang.",
  bima: "Anggi membuka lapak bersama para pedagang. Pajak Gambir kembali riuh oleh suara tawar-menawar.",
  sari: "Yoga menutup alat ukurnya di Batang Kuis. Sinyal ganjil itu akhirnya hilang.",
  fatih: "Fatih duduk di warung dekat jalan masuk Kualanamu. Kedengaran lagi angin lewat di pohon, sama ibu warung manggil orang minum kopi.",
};

export const gameCredits = {
  name: "Ahmad Syah Lubis",
  role: "Pembuat Tembung Adventure · Software Engineer",
  links: [
    { label: "LinkedIn", href: "https://linkedin.com/in/ahmadsyahlubis", detail: "ahmadsyahlubis" },
    { label: "GitHub", href: "https://github.com/ahmadsyahlubis", detail: "ahmadsyahlubis" },
    { label: "Instagram", href: "https://www.instagram.com/ahmadsyah_62/", detail: "@ahmadsyah_62" },
    { label: "Gmail", href: "mailto:ahmadsyahlubis62@gmail.com", detail: "ahmadsyahlubis62@gmail.com" },
  ],
} as const;
