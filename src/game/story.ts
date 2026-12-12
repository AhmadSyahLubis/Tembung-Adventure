import type { FighterId } from "./combat";
import { bosses, fighters, seasonOneStageCount, stages } from "./data";
import { bossDefeatArt } from "./enemyDefeat";
import { formatStageNumber } from "./storyProgress";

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
    defeat: "Saklar di sebelah kursi. Turunkan yang itu. Di bawah pemancar ada salinan surat kirim ke Kopdes Merah Putih. Simpan, besok subuh mobil yang sama berangkat lagi.",
    defeatReply: "Kumatikan dulu. Habis ini aku ke Kopdes bawa suratnya. Kalau ada muatan lain, warga di sana mesti tahu.",
    clue: "Urusan di pos selesai. Di salinan surat itu tertulis beras untuk Kopdes, tapi ada tanda merah di sebelah jam bongkar.",
  },
  {
    arrival: "Menjelang subuh, jagoan tiba di Kopdes Merah Putih dengan salinan surat kirim dari pos Arga di Kualanamu. Mobil boks yang sama sudah parkir di samping gerai. Warga mau bongkar beras, tapi orang-orang bercap merah menutup pintu gudang dari luar.",
    opening: {
      raka: "Itu mobil dari pos Arga, kan? Tengok, penyok di pintunya pun sama.",
      sari: "Jam kirimnya cocok sama catatan dari pos. Tapi siapa yang nambah tanda merah di bawahnya?",
      bima: "Ibu-ibu udah nunggu dari subuh. Kelen mundur dulu, biar kubuka jalan ke gerai.",
      nala: "Di suratnya tertulis bongkar di Kopdes. Kok karung yang di bak malah mau dibawa pergi lagi?",
      fatih: "Bah, sopirnya udah mau nurunkan karung. Siapa pula yang narik pintu gudang dari luar?",
    },
    first: {
      title: "Cap merah di pintu",
      text: "Capnya baru ditempel tadi. Di buku kami, muatannya masuk. Tapi Raksa bilang tak boleh bongkar sebelum dia yang tanda tangan.",
      reply: "Simpan buku catatannya, Bu. Jangan kasih siapa pun sampai kita cocokkan isinya.",
    },
    second: {
      title: "Dua surat buat satu mobil",
      text: "Aku cuma disuruh anter map, Kak. Dalamnya ada dua surat, nomor mobilnya sama. Satunya ditulis buat Penggilingan Padi.",
      reply: "Mana surat yang dari sopir? Kau temani ibu tadi dulu, biar kutanya Raksa.",
    },
    challenge: "Gudangnya kubuka kalau mobil itu jalan lagi. Kertas dari pos Arga kasih ke aku, tak usah kau bawa ke mana-mana.",
    challengeReply: "Berasnya udah sampai sini, Sak. Orang juga udah nunggu. Kau buka pintunya, surat ini tetap sama aku.",
    defeat: "Ini kunci gemboknya. Cap aslinya masih di Penggilingan Padi. Rudi yang pegang, dia tahu kenapa muatannya disuruh balik.",
    defeatReply: "Koperasi buka seperti biasa. Bu, tolong catat karung yang turun. Aku ke penggilingan nyari Rudi.",
    clue: "Pintu gudang dibuka dan warga membantu sopir menurunkan beras yang sudah sampai. Salinan dari Kualanamu dibawa ke penggilingan untuk dicocokkan.",
  },
  {
    arrival: "Di Penggilingan Padi, satu mesin hidup sejak pagi. Karung yang seharusnya dikirim ke Kopdes ditumpuk lagi di dekat timbangan. Petani yang datang tak dikasih lihat catatan beratnya.",
    opening: {
      raka: "Timbangan yang ini nyala, tapi angkanya dihadapkannya ke dinding. Coba kita lihat buku timbangnya.",
      sari: "Nomor setumpuk karung ini nyambung sama surat dari Kopdes. Berarti ini bukan kiriman lain.",
      bima: "Pak, taruh dulu karungnya. Kita timbang sama-sama waktu semua bisa lihat.",
      nala: "Beratnya beda jauh sama yang dicatat ibu tadi. Ada yang salah dari sini rupanya.",
      fatih: "Tadi orangnya Raksa bilang stok habis. Bah, ini karungnya sampai nutup separuh pintu.",
    },
    first: {
      title: "Timbangan diputar",
      text: "Rudi suruh kami timbang dari belakang. Pas kami minta bukti, katanya kertasnya besok. Berasnya udah mau dia angkut.",
      reply: "Tandai karung yang punya Bapak. Nanti kita cocokkan dengan buku sebelum ada yang berangkat.",
    },
    second: {
      title: "Catatan yang disobek",
      text: "Bagian beratnya disobek, Kak. Aku lihat potongannya dikasih ke sopir buat dibawa ke Bengkel Angkutan.",
      reply: "Cari sisa halamannya dulu. Aku mau tahu Rudi suruh sopir belok ke mana.",
    },
    challenge: "Kalau baca buku doang, kau tak tahu ongkos giling berapa. Seno kasih aku tempo bayar asal karungnya kutahan semalam.",
    challengeReply: "Soal ongkos ya ngomong sama petani. Jangan berat beras mereka pula kau kurangin.",
    defeat: "Capnya di laci timbangan. Catatan yang lengkap di Bengkel Angkutan, sama Jaka. Dia yang ganti jalur semua mobil.",
    defeatReply: "Pak, timbang ulang di depan semua orang. Aku cari Jaka sama catatan sopirnya.",
    clue: "Warga memutar timbangan menghadap halaman. Di lembar timbang yang tersisa ada nomor armada, sama dengan nomor pada surat dari pos Arga.",
  },
  {
    arrival: "Siang di Bengkel Angkutan. Mobil boks yang dijadwalkan ke Kopdes berderet di depan tempat servis. Di papan kerja, tujuan lama dicoret dan diganti dengan jadwal berangkat ke tepi sungai.",
    opening: {
      raka: "Aku kenal bedanya antre servis sama antre muat. Mobil yang siap jalan kok dimatikan semua?",
      sari: "Radio mereka satu frekuensi. Kalau dengar tujuan baru, coba catat jam berangkatnya.",
      bima: "Sopirnya ada, mobilnya ada. Yang kurang tinggal orang yang berani bilang siapa suruh nahan.",
      nala: "Yang di papan dicoret semua tujuan ke Kopdes. Coba cari salinan yang belum diubah.",
      fatih: "Tadi kulihat satu mobil keluar tanpa berhenti. Sopir di sini masih nunggu kabar mobil itu.",
    },
    first: {
      title: "Armada ditahan",
      text: "Mobil kami sehat, Kak. Jaka yang suruh parkir. Kalau mau bawa beras ke Kopdes, katanya jatah solar diputus.",
      reply: "Pegang kunci mobilmu sendiri, Bang. Aku cari catatan yang dipakai buat ancam kelen.",
    },
    second: {
      title: "Rute di balik nota",
      text: "Ada peta di balik nota servis. Garisnya sampai Dermaga Sungai. Aku disuruh kasih ke sopir yang jaga giliran malam.",
      reply: "Biar fotonya kusimpan. Nota ini balikin ke sopir, nanti dia yang jelasin ke warga.",
    },
    challenge: "Kalau mobil ini jalan ke koperasi, Seno tagih utang bengkel hari ini juga. Kau mau bantu bayar semua?",
    challengeReply: "Bengkelmu boleh cari cara bayar. Tapi jangan pakai mobil sopir dan beras warga buat nutup utang.",
    defeat: "Surat timbang ada di bawah papan servis. Mobil yang berangkat duluan turun di Dermaga Sungai. Nurdin yang terima barangnya.",
    defeatReply: "Serahkan suratnya ke sopir. Aku susul mobil yang udah jalan. Yang lain, tunggu sampai jalurnya jelas.",
    clue: "Sopir mencatat jam berangkat dari radio. Jagoan punya waktu sampai senja untuk mengejar muatan sebelum dipindah ke perahu.",
  },
  {
    arrival: "Di Dermaga Sungai, dua buruh membawa karung dari mobil boks ke perahu menjelang gelap. Kapal yang lebih besar menunggu di seberang. Nurdin menutup papan jalan supaya warga tak bisa mendekati tempat muat.",
    opening: {
      raka: "Ada nomor karung yang sama dengan surat timbang. Kalau perahu itu lepas, susah ngejarnya.",
      sari: "Radionya masih nyala. Dari sini mereka bisa kasih aba-aba ke kapal di seberang.",
      bima: "Bang, berhenti angkat dulu. Berat karung orang lain pun mesti jelas siapa yang terima.",
      nala: "Air lagi naik. Jangan ada yang loncat ke perahu, kita urus yang di papan dulu.",
      fatih: "Mesinnya udah hidup. Kau tetap di darat, Bang, biar kami yang ngomong sama Nurdin.",
    },
    first: {
      title: "Karung pindah ke perahu",
      text: "Katanya cuma pindah tempat sebentar. Tapi kami tak pernah dikasih alamat asli. Karung paling atas pun cap Kopdes masih jelas.",
      reply: "Kalau tak ada surat yang benar, berhenti bongkar dulu. Biar kutanya tujuan kapalnya.",
    },
    second: {
      title: "Tanda dari seberang",
      text: "Dari radio nyebut Gudang Rantai, Kak. Yang di seberang tugasku cuma tunggu dua lampu nyala.",
      reply: "Udah, jangan kasih aba-aba lagi. Kau tunjukkan jalan daratnya sama aku.",
    },
    challenge: "Aku dibayar antar sampai seberang. Kalau kelen mau ribut soal beras, ribut sama yang tanda tangan, bukan sama aku.",
    challengeReply: "Ya kasih lihat yang tanda tangan, Din. Tahan perahunya dulu. Orang nunggu beras itu dari pagi.",
    defeat: "Yang tanda tangan Seno. Semuanya disuruh masuk Gudang Rantai. Ini lembar penerimaannya, angka karungnya lengkap.",
    defeatReply: "Titip kapal sama buruh sini. Biar mereka muat lagi kalau petaninya udah setuju. Aku ke gudang lewat darat.",
    clue: "Tali perahu diikat kembali. Lembar dari Nurdin memperlihatkan tujuan asli setiap kiriman dan nama orang yang menahan barang.",
  },
  {
    arrival: "Malam di Gudang Rantai. Di balik pintunya ada tumpukan karung beras dengan cap dari berbagai desa. Seno sudah menyuruh orangnya mengunci halaman. Kalau surat asli sampai ke warga, tak ada lagi alasan untuk menahan kiriman.",
    opening: {
      raka: "Dari simpang sampai dermaga, semua ada tulisannya sekarang. Tinggal kita ambil buku penerimaannya.",
      sari: "Surat Arga, surat timbang, sama daftar kapal cocok semua. Tinggal cocokin isi gudangnya.",
      bima: "Nanti kita keluarkan karung sesuai daftar. Yang punya datang duluan, dia yang lihat pertama.",
      nala: "Banyak orang udah nunggu berasnya sampai malam. Jangan biarin satu mobil lagi keluar sembunyi-sembunyi.",
      fatih: "Tadi orang gudang bilang stok kosong. Dari celah pintu aja kelihatan karungnya sampai ke atas.",
    },
    first: {
      title: "Karung di balik pintu",
      text: "Seno bilang tunggu harga naik, baru boleh keluar. Di daftar muka ditulis gudangnya kosong, padahal kami yang ngangkat tadi.",
      reply: "Cari buku penerimaan yang lengkap. Kalau kelen mau keluar, pintu samping masih terbuka.",
    },
    second: {
      title: "Buku penerimaan",
      text: "Kutaro buku aslinya di bawah meja, Kak. Semua tujuan lama ada di situ. Seno nyimpen kunci pintu besar sendiri.",
      reply: "Bagus. Ajak buruh lain keluar dulu. Jangan ada yang berdiri dekat pintu waktu kubuka.",
    },
    challenge: "Tunggu dua hari aja. Harga naik, aku bayar semua yang kerja. Kalau beras kubiarin lewat sekarang, untungnya ke mana?",
    challengeReply: "Yang kerja dari pagi udah berhak dibayar. Orang Kopdes juga udah bayar berasnya. Bukakan pintu sekarang, Sen.",
    defeat: "Kuncinya di kantong jaket. Buku yang kau pegang itu benar. Suruh sopir masuk, masih sempat mereka antar sebelum pagi.",
    defeatReply: "Sopir ambil sesuai buku. Warga sama petani ikut hitung. Satu karung pun jangan salah tujuan.",
    clue: "Mobil pertama kembali ke Kopdes menjelang pagi. Petani mencocokkan beratnya dengan catatan mereka, lalu warga membuka kembali gerai.",
  },
] as const;

const aftermathTitles = [
  "Jalan dibuka", "Jalan dibuka", "Jalan dibuka", "Jalan dibuka", "Surat di bawah pemancar",
  "Gudang Kopdes dibuka", "Timbangan dibuka lagi", "Mobil siap jalan", "Perahu tetap di tepi", "Kiriman pulang",
];

export function getStoryScene(stageIndex: number, heroId: FighterId, beat: StoryBeat): StoryScene {
  const stage = Math.max(0, Math.min(stages.length - 1, stageIndex));
  const script = scripts[stage];
  const location = stages[stage];
  const boss = bosses[stage];
  const hero = fighters[heroId];
  const stageNumber = formatStageNumber(stage);
  const chapter = stage >= seasonOneStageCount ? "MUSIM 2 · " : "";
  const heroLine = (text: string): StoryLine => ({ speaker: hero.name, text, portrait: hero.portrait, role: "hero" });
  const other = (speaker: string, text: string, portrait?: string): StoryLine => ({ speaker, text, portrait, role: "other" });
  const bossLine = (text: string): StoryLine => ({ speaker: boss.name, text, portrait: boss.image, role: "boss" });
  const scene = {
    arrival: {
      kicker: `${chapter}STAGE ${stageNumber} · ${location.time}`, title: location.name,
      lines: [other("Narator", script.arrival), heroLine(script.opening[heroId])],
    },
    "after-wave-1": {
      kicker: "GELOMBANG 1 SELESAI", title: script.first.title,
      lines: [other("Warga", script.first.text), heroLine(script.first.reply)],
    },
    "after-wave-2": {
      kicker: "GELOMBANG 2 SELESAI", title: script.second.title,
      lines: [
        other(location.runnerName ?? "Bocil Usil", script.second.text, `/game/enemies/crews/${location.enemyCrew}/portrait.png`),
        heroLine(script.second.reply),
      ],
    },
    "boss-entrance": {
      kicker: "GELOMBANG 3 SELESAI", title: boss.name, subtitle: boss.title,
      lines: [bossLine(script.challenge), heroLine(script.challengeReply)],
    },
    "boss-defeat": {
      kicker: `BOS ${stageNumber} TUMBANG`, title: aftermathTitles[stage],
      lines: [
        { ...bossLine(script.defeat), portrait: bossDefeatArt(location.enemyCrew).portrait, defeated: true },
        heroLine(script.defeatReply),
        other("Narator", script.clue),
      ],
    },
  }[beat];
  return { ...scene, stageImage: location.image };
}
