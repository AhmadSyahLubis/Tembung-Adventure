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
    id: "raka", name: "Ahmad", epithet: "Mekanik Bara", origin: "Tembung", element: "Api",
    color: 0x9e3d29, accent: "#ff8b45", accentRgb: 0xff8b45, hp: 100, speed: 235,
    portrait: "/game/fighters/raka-bara.png",
    special1: { name: "Tinju Bara", damage: 12, range: 108, cooldown: 4, duration: 0.42 },
    special2: { name: "Luncur Pijar", damage: 15, range: 115, cooldown: 8, duration: 0.54 },
    special3: { name: "Sembur Bara", damage: 18, range: 130, cooldown: 8, duration: 0.66 },
    ultimate: { name: "Lingkar Bara", damage: 32, range: 135, duration: 0.88 },
  },
  nala: {
    id: "nala", name: "Dinda", epithet: "Ombak Lau Dendang", origin: "Lau Dendang", element: "Air",
    color: 0x217b85, accent: "#67d9e4", accentRgb: 0x67d9e4, hp: 95, speed: 210,
    portrait: "/game/fighters/nala-ombak.png",
    special1: { name: "Arus Datar", damage: 10, range: 290, cooldown: 5, duration: 0.5 },
    special2: { name: "Tirai Air", damage: 0, range: 0, cooldown: 10, duration: 0.48 },
    special3: { name: "Pusaran Parit", damage: 13, range: 190, cooldown: 8, duration: 0.69 },
    ultimate: { name: "Arus Balik", damage: 28, range: 185, duration: 0.88 },
  },
  bima: {
    id: "bima", name: "Anggi", epithet: "Benteng Gambir", origin: "Pajak Gambir", element: "Tanah",
    color: 0x746b39, accent: "#d2b071", accentRgb: 0xd2b071, hp: 120, speed: 160,
    portrait: "/game/fighters/bima-tanah.png",
    special1: { name: "Retak Tanah", damage: 14, range: 150, cooldown: 6, duration: 0.52 },
    special2: { name: "Teguh", damage: 0, range: 0, cooldown: 12, duration: 0.48 },
    special3: { name: "Dorong Batu", damage: 17, range: 130, cooldown: 8, duration: 0.67 },
    ultimate: { name: "Gempa Gambir", damage: 34, range: 160, duration: 0.95 },
  },
  sari: {
    id: "sari", name: "Yoga", epithet: "Kilat Batang Kuis", origin: "Batang Kuis", element: "Petir",
    color: 0xc8a12c, accent: "#9ae8ff", accentRgb: 0x9ae8ff, hp: 90, speed: 240,
    portrait: "/game/fighters/yoga-kilat.png",
    special1: { name: "Sambar Garis", damage: 11, range: 330, cooldown: 5, duration: 0.4 },
    special2: { name: "Langkah Tegangan", damage: 0, range: 0, cooldown: 8, duration: 0.3 },
    special3: { name: "Sambar Langit", damage: 16, range: 240, cooldown: 9, duration: 0.64 },
    ultimate: { name: "Jaring Kilat", damage: 29, range: 260, duration: 0.78 },
  },
  fatih: {
    id: "fatih", name: "Fatih", epithet: "Si Kaki Angin", origin: "Kualanamu", element: "Angin",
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
  { name: "Bang Peluit", title: "Raja Palang", element: "Angin", elementType: "wind", image: "/game/enemies/boss-peluit.png", color: 0xffb35c, move: "Tiupan Peluit" },
  { name: "Si Rawa", title: "Juru Kunci Kanal", element: "Air", elementType: "water", image: "/game/enemies/boss-rawa.png", color: 0x70d5cf, move: "Pusaran Kanal" },
  { name: "Guntur Kabel", title: "Si Tangan Korslet", element: "Petir", elementType: "lightning", image: "/game/enemies/boss-kabel.png", color: 0xf9df70, move: "Sengat Kabel" },
  { name: "Damar Peti", title: "Raja Palak Gambir", element: "Tanah", elementType: "earth", image: "/game/enemies/boss-peti.png", color: 0xd9a86a, move: "Hantam Peti" },
  { name: "Arga Gema", title: "Juragan Speaker", element: "Gema", elementType: "echo", image: "/game/enemies/boss-gema.png", color: 0xc897ed, move: "Gelombang Gema" },
  { name: "Raksa Segel", title: "Juragan Cap", element: "Tanah", elementType: "earth", image: "/game/enemies/boss-segel.png", color: 0xd9a86a, move: "Cap Batu" },
  { name: "Rudi Giling", title: "Jagoan Cerobong", element: "Angin", elementType: "wind", image: "/game/enemies/boss-giling.png", color: 0xe0c27b, move: "Hembus Sekam" },
  { name: "Jaka Dinamo", title: "Si Tangan Setrum", element: "Petir", elementType: "lightning", image: "/game/enemies/boss-dinamo.png", color: 0xf9df70, move: "Sengat Dinamo" },
  { name: "Nurdin Arus", title: "Juragan Tambat", element: "Air", elementType: "water", image: "/game/enemies/boss-arus.png", color: 0x70d5cf, move: "Pusaran Tambat" },
  { name: "Seno Rantai", title: "Juragan Gudang", element: "Gema", elementType: "echo", image: "/game/enemies/boss-rantai.png", color: 0xc897ed, move: "Dentum Rantai" },
] as const;

export type BossElement = (typeof bosses)[number]["elementType"];

type StageDefinition = {
  name: string;
  place: string;
  time: string;
  enemyCrew: string;
  image: string;
  story: string;
  runnerName?: string;
};

export const stages: readonly StageDefinition[] = [
  { name: "Simpang Beo", place: "Lau Dendang", time: "Sore", enemyCrew: "peluit", image: "/game/stages/simpang-beo.png", story: "Bang Peluit dan anak buahnya bikin orang susah lewat dekat tugu beo." },
  { name: "Lau Dendang", place: "Jalur air", time: "Senja", enemyCrew: "rawa", image: "/game/stages/lau-dendang.png", story: "Si Rawa bikin kanal naik. Warga jadi tak bisa menyeberang." },
  { name: "Tembung", place: "Jalan besar", time: "Malam hujan", enemyCrew: "kabel", image: "/game/stages/tembung.png", story: "Guntur Kabel bikin lampu jalan mati hidup. Cari dia sebelum makin kacau." },
  { name: "Pajak Gambir", place: "Pasar", time: "Pagi", enemyCrew: "peti", image: "/game/stages/pajak-gambir.png", story: "Damar Peti minta uang dari pedagang dan menutup lapak dengan peti." },
  { name: "Kualanamu", place: "Batang Kuis", time: "Menjelang malam", enemyCrew: "gema", image: "/game/stages/kualanamu.png", story: "Arga Gema memasang speaker di jalan menuju Kualanamu. Cari alat terakhirnya." },
  { name: "Kopdes Merah Putih", place: "Halaman koperasi", time: "Fajar", enemyCrew: "segel", runnerName: "Kurir Segel", image: "/game/stages/kopdes-merah-putih.png", story: "Raksa Segel menahan berkas pengiriman koperasi. Temui pengurus di halaman." },
  { name: "Penggilingan Padi", place: "Kampung sawah", time: "Pagi", enemyCrew: "giling", runnerName: "Pelari Gilingan", image: "/game/stages/penggilingan-padi.png", story: "Rudi Giling menutup jalur keluar karung beras. Cari tahu ke mana muatannya dibawa." },
  { name: "Bengkel Angkutan", place: "Jalur truk", time: "Siang", enemyCrew: "dinamo", runnerName: "Kurir Dinamo", image: "/game/stages/bengkel-angkutan.png", story: "Jaka Dinamo menahan truk di bengkel. Buka jalur pengiriman." },
  { name: "Dermaga Sungai", place: "Tepi Sungai Deli", time: "Senja", enemyCrew: "arus", runnerName: "Pengintai Tambat", image: "/game/stages/dermaga-sungai.png", story: "Nurdin Arus menguasai dermaga. Ikuti jejak muatan di tepi sungai." },
  { name: "Gudang Rantai", place: "Pergudangan", time: "Malam", enemyCrew: "rantai", runnerName: "Kurir Gudang", image: "/game/stages/gudang-rantai.png", story: "Seno Rantai menyimpan muatan warga di gudang. Buka jalan agar semuanya bisa dibawa pulang." },
];

export const seasonOneStageCount = 5;
export const storySeasons = [
  { label: "Musim 1", start: 0, stages: stages.slice(0, seasonOneStageCount) },
  { label: "Musim 2", start: seasonOneStageCount, stages: stages.slice(seasonOneStageCount) },
] as const;

export const endings: Record<FighterId, string> = {
  raka: "Ahmad membetulkan pintu gudang yang macet, lalu ikut warga mengangkat karung pertama ke mobil Kopdes.",
  nala: "Dinda menemani perahu muatan terakhir berlabuh. Warga yang menunggu di Kopdes akhirnya dapat beras pagi itu.",
  bima: "Anggi ikut menimbang karung di Kopdes. Kali ini petani melihat sendiri timbangannya, dari karung pertama sampai terakhir.",
  sari: "Yoga membetulkan radio di pos dermaga. Saat truk Kopdes berangkat, kabarnya sampai ke petani sebelum matahari terbit.",
  fatih: "Fatih mengantar kabar ke sopir dari dermaga sampai bengkel. Begitu jalan terbuka, dia singgah dulu bawa nasi bungkus buat mereka.",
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
