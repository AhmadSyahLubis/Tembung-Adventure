import type { FighterId } from "./combat";
import { bosses, fighters, stages } from "./data";
import { bossDefeatArt } from "./enemyDefeat";

export type StoryBeat = "arrival" | "after-wave-1" | "after-wave-2" | "boss-entrance" | "boss-defeat";
export type StoryLine = { speaker: string; text: string; portrait?: string; defeated?: boolean; role: "hero" | "boss" | "other" };
export type StoryScene = { kicker: string; title: string; subtitle?: string; stageImage: string; lines: StoryLine[] };

const scripts = [
  {
    arrival: "Di Simpang Beo, orang pulang kerja disuruh putar balik. Tiap peluit bunyi, anak buah Bang Peluit tambah rapat menutup jalan dekat tugu.",
    opening: {
      raka: "Tadi pagi masih bisa lewat sini aku. Coba kutengok kenapa palangnya diturunkan.",
      sari: "Peluitnya bunyi tiap ada yang mendekat. Itu aba-aba buat anak buahnya rupanya.",
      bima: "Banyak yang mau pulang udah antre di belakang. Kubuka dulu jalannya.",
      nala: "Kulihat tadi ada ibu bawa belanjaan disuruh mutar. Jauh kali kalau lewat belakang.",
      fatih: "Bah, dari ujung jalan pun kedengaran peluitnya. Apa pula yang dijaganya?",
    },
    first: {
      title: "Jalan ditutup",
      text: "Mereka bilang simpang ditutup. Tapi tadi satu mobil boks malah disuruh lewat.",
      reply: "Berarti palangnya dipasang supaya mobil itu bisa lewat. Kutanya anak peluit di depan.",
    },
    second: {
      title: "Mobil boks di simpang",
      text: "Ke Lau Dendang, Kak. Aku yang disuruh tiup peluit kecil pas mobilnya lewat. Bang Peluit masih di dekat tugu.",
      reply: "Udah, sana balik ke rumah. Biar aku yang tanya Bang Peluit soal mobil itu.",
    },
    challenge: "Mobilnya udah lewat. Aku masih dibayar buat tahan orang di sini. Kau pun putar baliklah.",
    challengeReply: "Jalan ini dipakai orang sekampung, Bang. Angkat palangnya.",
    defeat: "Angkatlah palangnya. Damar yang bayar aku. Mobilnya ambil jalan tanggul Lau Dendang. Si Rawa nunggu di pintu air.",
    defeatReply: "Kau bukakan jalan buat warga. Aku nyusul ke pintu air.",
    clue: "Warga mulai lewat lagi. Bekas ban mobil boks masih kelihatan di belokan ke Lau Dendang.",
  },
  {
    arrival: "Bekas ban itu sampai ke tanggul Lau Dendang. Jalur di atas tanggul masih kering, tapi pintu air terbuka sampai jembatan warga kebanjiran.",
    opening: {
      raka: "Mobilnya bisa lewat atas tanggul. Orang jalan kaki yang kena susahnya.",
      sari: "Lampu pompa hidup terus. Kalau pintunya dibiarin begini, air bakal naik lagi.",
      bima: "Kalau air sampai ke teras, barang warga dulu yang mesti diangkat.",
      nala: "Aku biasa lewat jembatan ini. Airnya tak pernah setinggi ini kalau pintunya diatur betul.",
      fatih: "Suara airnya deras kali. Jangan ada yang nyoba nyebrang dulu.",
    },
    first: {
      title: "Jembatan kebanjiran",
      text: "Air mulai naik begitu Si Rawa buka pintu air. Kami disuruh nunggu, katanya sebentar. Udah sejam ini.",
      reply: "Tunggu di atas tanggul dulu. Aku cari yang buka pintunya.",
    },
    second: {
      title: "Kunci pintu air",
      text: "Kuncinya di Si Rawa. Tadi dia bilang jangan cabut kabel pompa, kabelnya punya Guntur.",
      reply: "Kabelnya jangan kelen pegang. Bilang ke warga menjauh dulu dari tiang pompa.",
    },
    challenge: "Damar janji betulkan tanggul kalau jalur mobilnya kosong. Biar lewat dulu mobil itu, baru kututup airnya.",
    challengeReply: "Mobilnya udah lewat, Rawa. Airnya sekarang masuk ke rumah orang. Tutup pintunya.",
    defeat: "Kumatikan pompanya sama kututup pintunya. Kalau mau tanya soal kabel, Guntur jaga panel listrik di Tembung.",
    defeatReply: "Tunggu sampai air surut baru orang boleh nyebrang. Aku ke Tembung.",
    clue: "Air turun dari bibir jembatan. Kabel pompa terbentang dari tanggul sampai ke jalan besar Tembung.",
  },
  {
    arrival: "Kabel dari pompa Lau Dendang masuk ke panel listrik di Tembung. Hujan mulai turun. Lampu toko padam satu-satu, tapi jalur belakang masih dipakai mobil boks itu.",
    opening: {
      raka: "Panel ini biasa nyuplai lampu sampai dekat bengkelku. Siapa pula yang utak-atik malam ini?",
      sari: "Arusnya dialihkan dari panel. Kalau ada kabel melintang di jalan, jangan diinjak.",
      bima: "Ramai yang masih nunggu di dalam toko. Kasih ruang buat mereka keluar dulu.",
      nala: "Genangannya sampai ke kaki tiang. Jauh-jauh dari situ, ya.",
      fatih: "Kedengaran mesin mobil di belakang toko. Jalur itu sengaja dibiarin gelap.",
    },
    first: {
      title: "Lampu jalan dipadamkan",
      text: "Tiap mobil boks mau lewat belakang, orangnya Guntur matikan lampu. Habis lewat, baru dinyalakannya lagi.",
      reply: "Jadi orang toko tak bisa lihat apa yang dibawanya. Kucari dulu panelnya.",
    },
    second: {
      title: "Panel di ujung jalan",
      text: "Di ujung sana. Tadi kami disuruh awasi sakelar kecil. Katanya habis ini mobilnya bongkar di Pajak Gambir.",
      reply: "Jangan pencet apa-apa lagi. Bilang sama yang lain jangan dekat panel.",
    },
    challenge: "Cuma numpang gelap sebentar. Damar kasih bagian kalau barangnya sampai dan tak ada yang lihat.",
    challengeReply: "Lampu dipadamkan waktu jalan masih ramai, terus kau bilang cuma sebentar? Hidupkan lagi.",
    defeat: "Lampunya sudah hidup. Kalau mau susul mobilnya, mereka bongkar peti speaker di Pajak Gambir besok pagi.",
    defeatReply: "Besok pagi aku ke pajak. Panel ini biar orang listrik yang periksa.",
    clue: "Lampu toko menyala lagi. Menjelang pagi, kabar soal mobil itu sampai ke pedagang Pajak Gambir.",
  },
  {
    arrival: "Pagi di Pajak Gambir. Mobil boks dari Tembung sudah pergi. Yang tertinggal cuma peti kosong di depan lapak dan Damar yang minta bayaran untuk membukanya.",
    opening: {
      raka: "Ada busa pembungkus speaker di satu peti. Isinya sudah dipindahkan rupanya.",
      sari: "Kabel yang tersisa kabel speaker. Kalau barangnya sudah berangkat, harus ada yang lihat mobilnya.",
      bima: "Lapak langgananku pun dipalangi. Kita angkat petinya dulu, baru cari Damar.",
      nala: "Pedagang sayur dari tadi nunggu di pinggir. Bantu bukakan jalan masuk dulu, ya.",
      fatih: "Petinya kosong tapi dibariskan sampai ke jalan. Memang sengaja disuruh antre di sini orang.",
    },
    first: {
      title: "Lapak dipalang peti",
      text: "Damar minta uang kalau kami mau buka kios. Padahal petinya dipindah sendiri pun kami sanggup.",
      reply: "Nggak usah bayar. Nanti kita angkat sama-sama. Kucari dulu siapa yang angkut isinya.",
    },
    second: {
      title: "Kiriman speaker",
      text: "Diangkut orangnya Arga. Ada tulisan Batang Kuis di surat kirimnya. Damar masih di belakang pasar.",
      reply: "Oke, pulanglah dulu. Biar aku yang pastikan sama Damar.",
    },
    challenge: "Petinya memang kosong. Dengan begini, orang bayar sendiri kalau mau buka kios. Yang berisi sudah dikirim.",
    challengeReply: "Itu lapak orang yang cari makan. Suruh anak buahmu angkat petinya, sekarang.",
    defeat: "Udah, kuangkat. Arga bawa speakernya ke pos pinggir jalan di Batang Kuis, arah Kualanamu. Nanti sore katanya mulai dipakai.",
    defeatReply: "Kau bantu buka semua lapak dulu. Aku ke pos itu sebelum sore.",
    clue: "Pedagang mulai buka lapak. Surat kirim menunjukkan pos dekat jalan menuju Kualanamu, dari arah Batang Kuis.",
  },
  {
    arrival: "Sore di Batang Kuis, dekat jalan ke Kualanamu. Speaker kiriman Damar sudah berderet dari pos sampai tikungan. Yang diputar keras-keras ternyata bunyi peluit dan rekaman ribut dari tempat-tempat tadi.",
    opening: {
      raka: "Kedengaran peluit dari Simpang Beo. Ada yang mutar ulang semua bunyi itu dari pos.",
      sari: "Kabel speakernya bertemu di satu pos. Kumatikan dari sumbernya nanti.",
      bima: "Orang mau ke bandara sampai berhenti di tikungan. Bikin jalan dulu buat mereka.",
      nala: "Sampai suara air dari kanal pun diputar. Pantes orang kira ada banjir lagi.",
      fatih: "Itu posnya di ujung tikungan. Tahan telinga dulu, kita dekati dari samping.",
    },
    first: {
      title: "Suara dari pos",
      text: "Orang Arga bilang bayar dulu baru dikecilkan suaranya. Dari sore kami disuruh putar balik terus.",
      reply: "Simpan uangnya. Aku cari yang megang pengatur volume.",
    },
    second: {
      title: "Pemancar di dalam pos",
      text: "Yang kecil-kecil cuma speaker, Kak. Arga pegang pemancarnya di dalam pos. Kami disuruh jaga kabel di luar.",
      reply: "Tinggal kabelnya di situ. Ajak kawanmu menjauh sebelum speakernya dikeraskan lagi.",
    },
    challenge: "Enak, kan, kalau satu jalan bisa kuatur dari satu pos? Bayar aja, nanti kubikin sunyi.",
    challengeReply: "Dari simpang sampai sini orang kau paksa bayar. Cukup. Matikan pemancarnya.",
    defeat: "Saklar utama di sebelah kursi. Turunkan yang itu, baru semua speaker mati.",
    defeatReply: "Kumatikan sekarang. Habis ini, pulanglah kita.",
    clue: "Pengeras suara mati. Kendaraan yang tadi tertahan mulai jalan lagi. Urusan di pos itu selesai.",
  },
] as const;

const finalReplies: Record<FighterId, string> = {
  raka: "Udah mati. Besok pagi baru kucek lagi kabel di bengkel. Malam ini kita pulang aja.",
  sari: "Saklarnya udah turun. Kucabut kabel masuknya biar tak bisa dihidupkan dari pos lagi.",
  bima: "Udah sunyi. Ayo bantu orang yang tadi tertahan sampai ke jalan besar.",
  nala: "Kumatikan sekarang. Habis ini, pulanglah kita. Aku pengin lihat air kanal udah surut apa belum.",
  fatih: "Matilah speakernya. Yuk, singgah minum di warung sebelum pulang.",
};

export function getStoryScene(stageIndex: number, heroId: FighterId, beat: StoryBeat): StoryScene {
  const stage = Math.max(0, Math.min(stages.length - 1, stageIndex));
  const script = scripts[stage];
  const location = stages[stage];
  const boss = bosses[stage];
  const hero = fighters[heroId];
  const finalStage = stage === stages.length - 1;
  const heroLine = (text: string): StoryLine => ({ speaker: hero.name, text, portrait: hero.portrait, role: "hero" });
  const other = (speaker: string, text: string, portrait?: string): StoryLine => ({ speaker, text, portrait, role: "other" });
  const bossLine = (text: string): StoryLine => ({ speaker: boss.name, text, portrait: boss.image, role: "boss" });
  const scene = {
    arrival: {
      kicker: `STAGE 0${stage + 1} · ${location.time}`, title: location.name,
      lines: [other("Narator", script.arrival), heroLine(script.opening[heroId])],
    },
    "after-wave-1": {
      kicker: "GELOMBANG 1 SELESAI", title: script.first.title,
      lines: [other("Warga", script.first.text), heroLine(script.first.reply)],
    },
    "after-wave-2": {
      kicker: "GELOMBANG 2 SELESAI", title: script.second.title,
      lines: [
        other("Bocil Usil", script.second.text, `/game/enemies/crews/${location.enemyCrew}/portrait.png`),
        heroLine(script.second.reply),
      ],
    },
    "boss-entrance": {
      kicker: "GELOMBANG 3 SELESAI", title: boss.name, subtitle: boss.title,
      lines: [bossLine(script.challenge), heroLine(script.challengeReply)],
    },
    "boss-defeat": {
      kicker: `BOS 0${stage + 1} TUMBANG`, title: finalStage ? "Keributan reda" : "Jalan dibuka",
      lines: [
        { ...bossLine(script.defeat), portrait: bossDefeatArt(location.enemyCrew).portrait, defeated: true },
        heroLine(finalStage ? finalReplies[heroId] : script.defeatReply),
        other("Narator", script.clue),
      ],
    },
  }[beat];
  return { ...scene, stageImage: location.image };
}
