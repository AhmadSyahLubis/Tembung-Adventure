import type { FighterId } from "./combat";
import { bosses, fighters, stages } from "./data";
import { bossDefeatArt } from "./enemyDefeat";

export type StoryBeat = "arrival" | "after-wave-1" | "after-wave-2" | "boss-entrance" | "boss-defeat";
export type StoryLine = { speaker: string; text: string; portrait?: string; defeated?: boolean; role: "hero" | "boss" | "other" };
export type StoryScene = { kicker: string; title: string; stageImage: string; lines: StoryLine[] };

const scripts = [
  {
    arrival: "Sore di Simpang Beo biasanya ramai. Hari ini orang-orang malah putar balik. Ada yang meniup peluit terus dari dekat tugu.",
    first: "Dari tadi preman itu jaga simpang. Mau lewat pun kami dihalau, Bang.",
    second: "Kami cuma disuruh ribut pakai peluit kecil, Bang. Yang nyuruh Bang Peluit, dekat tugu sana!",
    challenge: "Mau lewat sini? Minta izin dulu sama aku, bah!",
    defeat: "Udah, udah. Peluitku pun diam. Coba kau ke Lau Dendang, lihat yang di kanal sana.",
    clue: "Simpang mulai ramai lagi. Tapi dari arah Lau Dendang, suara airnya terdengar makin keras.",
  },
  {
    arrival: "Jalan ke Lau Dendang becek. Di kanal, air naik sampai hampir menutup jembatan. Ada potongan kabel hanyut dari hulu.",
    first: "Si Rawa nyuruh kami putar jauh. Padahal ini jalan paling dekat buat pulang, Dek.",
    second: "Kami disuruh numpuk kayu dekat kanal. Kukira buat main, rupanya airnya jadi naik. Maaf ya, Kak.",
    challenge: "Coba aja lewat jembatan itu. Sekali kuputar airnya, hanyut kau!",
    defeat: "Bah, surut pula airnya. Kalau kau cari yang lain, Guntur Kabel ada di Tembung.",
    clue: "Warga bisa menyeberang lagi. Dari arah Tembung, lampu jalan berkedip satu per satu.",
  },
  {
    arrival: "Hujan turun di Tembung. Lampu toko sebentar hidup, sebentar mati. Orang-orang cuma bisa nunggu di dalam.",
    first: "Tiap gerombolan itu lewat, kabel atas jalan langsung nyambar. Kami jadi takut buka toko.",
    second: "Kami disuruh pencet sakelar bohongan, Kak. Yang asli dipegang Guntur Kabel. Sumpah, kami nggak tahu bakal begini.",
    challenge: "Mau coba lawan aku? Sekali kusentuh kabelnya, gelap semua jalan ini!",
    defeat: "Arusku habis. Damar Peti lagi kumpulkan barang di Pajak Gambir. Mungkin dia yang kau cari.",
    clue: "Lampu Tembung menyala lagi. Seorang pedagang berlari dari arah Pajak Gambir, minta tolong.",
  },
  {
    arrival: "Pagi-pagi Pajak Gambir harusnya sudah ribut orang belanja. Tapi banyak lapak masih tutup; depannya ditumpuki peti.",
    first: "Mau buka lapak sendiri pun Damar minta uang, Nak. Kalau nggak bayar, petinya ditaruh di depan kios.",
    second: "Kami disuruh ketuk-ketuk peti sama usir pembeli. Udah nggak mau lagi, Bang. Seram kali rupanya.",
    challenge: "Di pasar ini semua ada hitungannya. Lewat depan petiku pun kau bayar!",
    defeat: "Habislah petiku. Arga Gema bawa alat terakhir ke arah Kualanamu. Sana kau cari dia.",
    clue: "Peti-peti disingkirkan. Pasar hidup lagi, sementara jejak alat itu mengarah ke Batang Kuis dan Kualanamu.",
  },
  {
    arrival: "Di jalan menuju Kualanamu, suara peluit terdengar lagi. Disusul gemuruh air dan bunyi listrik. Semuanya keluar dari speaker kecil di pinggir jalan.",
    first: "Speaker itu dipasang sepanjang jalan, Bang. Bunyi dari empat tempat tadi diputar ulang terus. Pening kami dengarnya.",
    second: "Kukira itu speaker buat musik. Arga yang nyuruh taruh di sini. Boleh kami ambil balik, Kak?",
    challenge: "Sudah sampai sini kau? Bagus. Kumpulkan semua suara itu, biar satu jalan ini pun ikut kacau!",
    defeat: "Bah... diam semua rupanya. Ambil aja alat itu. Aku pun udah capek dengar suaranya.",
    clue: "Lima tempat sudah selesai dibereskan. Speaker terakhir dimatikan, dan jalan pulang akhirnya tenang.",
  },
] as const;

const replies: Record<FighterId, Record<StoryBeat, string>> = {
  raka: {
    arrival: "Ribut kali di sini. Kucari dulu siapa yang bikin begini.",
    "after-wave-1": "Kelen tunggu di tempat aman dulu. Biar kulihat ke depan.",
    "after-wave-2": "Udah, sana pulang. Yang nyuruh kelen biar kuhadapi.",
    "boss-entrance": "Jalan orang kau tutup pula. Sini, hadapi aku!",
    "boss-defeat": "Aman sini. Kulanjut cari kawannya yang lain.",
  },
  sari: {
    arrival: "Ada yang nyambungin semua keributan ini. Coba kulihat dari mana asalnya.",
    "after-wave-1": "Nah, ketemu arahnya. Kita maju lagi.",
    "after-wave-2": "Jangan pegang alat itu, ya. Biar aku yang matikan.",
    "boss-entrance": "Dari tadi kuperhatikan gerakmu. Ayo, coba lagi.",
    "boss-defeat": "Yang di sini udah mati. Tapi masih ada sinyal dari tempat lain.",
  },
  bima: {
    arrival: "Kasihan orang mau lewat pun susah. Kubereskan dulu jalan ini.",
    "after-wave-1": "Tolong bantu yang masih tertahan, ya. Aku ke depan.",
    "after-wave-2": "Pulanglah dulu kelen. Jangan ikut gerombolan itu lagi.",
    "boss-entrance": "Kalau masih mau ganggu warga, lewat aku dulu kau.",
    "boss-defeat": "Sudah bisa lewat semua. Sekarang cari siapa lagi di belakangnya.",
  },
  nala: {
    arrival: "Ada yang manggil minta tolong. Ayo cepat, sebelum makin ramai.",
    "after-wave-1": "Lewat sebelah sana aja, lebih aman. Aku jaga sini.",
    "after-wave-2": "Kelen nggak usah ikut ribut. Pulang, kasih tahu yang lain ya.",
    "boss-entrance": "Orang-orang udah takut kali gara-gara kau. Cukup, ya.",
    "boss-defeat": "Syukurlah, mereka bisa tenang. Aku lanjut ke tempat berikutnya.",
  },
  fatih: {
    arrival: "Bah, dari jauh pun kedengaran ributnya. Coba kulihat dulu siapa di depan.",
    "after-wave-1": "Sini, lewat celah ini aja. Yang di depan biar kuurus.",
    "after-wave-2": "Udah, pulanglah kalian. Kalau disuruh lagi, bilang sama orang rumah.",
    "boss-entrance": "Kau yang bikin semua orang putar balik? Buka jalannya, bah.",
    "boss-defeat": "Nah, udah bisa lewat. Aku nyusul yang satu lagi dulu.",
  },
};

const finalReplies: Record<FighterId, string> = {
  raka: "Udah, matikan speakernya. Biar orang bisa pulang tenang.",
  sari: "Ini pemancar terakhirnya. Kumatikan dulu, habis itu beres.",
  bima: "Selesai urusan kita. Besok orang bisa kerja tenang lagi.",
  nala: "Kumatikan speakernya dulu. Habis itu, pulanglah kita.",
  fatih: "Udah sunyi, kan? Yuk, kita singgah minum dulu sebelum pulang.",
};

export function getStoryScene(stageIndex: number, heroId: FighterId, beat: StoryBeat): StoryScene {
  const stage = Math.max(0, Math.min(4, stageIndex));
  const script = scripts[stage];
  const boss = bosses[stage];
  const hero = fighters[heroId];
  const finalStage = stage === stages.length - 1;
  const reply = finalStage && beat === "boss-defeat" ? finalReplies[heroId] : replies[heroId][beat];
  const heroLine: StoryLine = { speaker: hero.name, text: reply, portrait: hero.portrait, role: "hero" };
  const other = (speaker: string, text: string, portrait?: string): StoryLine => ({ speaker, text, portrait, role: "other" });
  const bossLine = (text: string): StoryLine => ({ speaker: boss.name, text, portrait: boss.image, role: "boss" });
  const scene = {
    arrival: { kicker: `STAGE 0${stage + 1} · ${stages[stage].time}`, title: stages[stage].name, lines: [other("Narator", script.arrival), heroLine] },
    "after-wave-1": { kicker: "GELOMBANG 1 SELESAI", title: "Warga mulai bisa lewat", lines: [other("Warga", script.first), heroLine] },
    "after-wave-2": { kicker: "GELOMBANG 2 SELESAI", title: "Bocil akhirnya cerita", lines: [other("Bocil Usil", script.second, `/game/enemies/crews/${stages[stage].enemyCrew}/portrait.png`), heroLine] },
    "boss-entrance": { kicker: "GELOMBANG 3 SELESAI", title: boss.name, lines: [bossLine(script.challenge), heroLine] },
    "boss-defeat": {
      kicker: `BOS 0${stage + 1} TUMBANG`,
      title: finalStage ? "Keributan reda" : "Lanjut ke mana?",
      lines: [
        { ...bossLine(script.defeat), portrait: bossDefeatArt(stages[stage].enemyCrew).portrait, defeated: true },
        heroLine,
        other("Narator", script.clue),
      ],
    },
  }[beat];
  return { ...scene, stageImage: stages[stage].image };
}
