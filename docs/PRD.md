# PRD — Tembung Adventure

**Versi:** 2.1 · **Tanggal:** 10 Desember 2026 · **Status:** playable

## Ringkasan

Tembung Adventure adalah game aksi 2D pixel art untuk browser. Pemain memilih satu dari lima pahlawan, menjalani lima stage berurutan, mengatasi tiga gelombang pengacau di tiap stage, lalu melawan bos khas lokasi. Tiga referensi pengguna menjadi acuan gaya pixel art. Karakter, latar, cerita, musik, dan efek dibuat orisinal.

Game memakai Next.js, Phaser, TypeScript, dan Web Audio. `next build` menghasilkan situs statis untuk Vercel. Progres tersimpan per karakter di browser melalui `localStorage`; tidak ada akun atau server gameplay.

## Tujuan pengalaman

- Pemain langsung memilih satu pahlawan dan mengerti urutan lima lokasi.
- Tiap stage terasa seperti perjalanan menembus kerumunan sebelum bos, bukan duel PvP.
- Lima pahlawan berbeda pada kecepatan, HP, elemen, jangkauan skill, dan tampilan.
- Setiap bos punya siluet, elemen, efek serangan, dan dampak mekanis sendiri.
- Kalah memberi retry stage; menang membuka stage berikutnya dan akhirnya ending karakter.

## Alur utama

**Menu → pilih pahlawan → peta → adegan pembuka → stage (gelombang 1–3, dialog di antaranya, bos) → adegan setelah bos → hasil → stage berikutnya → ending dan kredit.** Peta memungkinkan mengulang stage yang sudah terbuka. HP pulih sedikit antarwave. Setelah HP bos habis, empat pose jatuh dimainkan hingga bos rebah. Adegan setelah menang memakai pose rebah yang sama. Dialog menggunakan ragam Indonesia sehari-hari dengan sentuhan Medan yang wajar.

Gelombang berisi preman dewasa dan bocil usil dengan kostum dan elemen sesuai bos daerahnya. Preman punya 26–46 HP tergantung stage dan gelombang, lalu jatuh dalam empat pose saat HP habis. Bocil usil mengganggu meter, kaget, dan berlari keluar arena saat tertangkap. Pahlawan mengandalkan pukulan, tendangan, dan jurus elemen. Bos punya 70–118 HP, tiga skill, dan satu ultimate. Arena menandai wilayah yang akan terkena jurus bos selama ancang-ancang, sehingga pemain bisa menghindar atau bersiap menahan serangan.

## Stage dan bos

| # | Lokasi dan latar | Bos dan ciri visual | Jurus khas dalam gameplay |
|---|---|---|---|
| 1 | Simpang Beo, tugu burung beo di tiang putih, sore | **Bang Peluit**, rompi jingga dan peluit | Tiupan angin mendorong pahlawan menjauh |
| 2 | Lau Dendang, kanal dan jembatan, senja | **Si Rawa**, jas hujan hijau kebiruan | Pusaran kanal memperlambat gerak sementara |
| 3 | Tembung, jalan besar dan hujan malam | **Guntur Kabel**, lilitan kabel listrik | Sengat kabel menguras meter ultimate |
| 4 | Pajak Gambir, pasar Tembung, pagi | **Damar Peti**, pelindung tangan dari peti | Hantaman tanah memberi chip damage saat guard |
| 5 | Kawasan publik menuju Kualanamu dari Batang Kuis, blue hour | **Arga Gema**, sinyal ungu | Gelombang gema memberi serangan susulan tertunda |

Lokasi adalah latar fiksi yang terinspirasi daerah, bukan reproduksi geografi atau kondisi terkini. Kualanamu berada di Kecamatan Beringin; Batang Kuis adalah arah pendekatannya. [Data bandara Kemenhub](https://hubud.kemenhub.go.id/bandara/278). Pajak Gambir mengacu ke kawasan pasar Tembung. [Kajian Pasar Gambir](https://cerdika.publikasiindonesia.id/index.php/cerdika/article/download/740/938).

## Pahlawan yang dapat dipilih

| Karakter | Identitas | Elemen | HP | Gaya | Skill 1 / Skill 2 / Skill 3 / Ultimate |
|---|---|---|---:|---|---|
| **Ahmad** | Montir Tembung | Api | 100 | Cepat, jarak dekat | Tinju Bara / Luncur Pijar / Sembur Bara / Lingkar Bara |
| **Dinda** | Kurir Lau Dendang | Air | 95 | Jarak menengah | Arus Datar / Tirai Air / Pusaran Parit / Arus Balik |
| **Anggi** | Pekerja pasar | Tanah | 120 | Tangguh, lambat | Retak Tanah / Teguh / Dorong Batu / Gempa Gambir |
| **Yoga** | Teknisi Batang Kuis | Petir | 90 | Sangat cepat | Sambar Garis / Langkah Tegangan / Sambar Langit / Jaring Kilat |
| **Fatih** | Jagoan Kualanamu | Angin | 92 | Cepat, mengatur jarak | Hembus Samping / Putar Angin / Tarik Pusaran / Langit Berputar |

Pukul dan tendang punya jangkauan serta tempo berbeda. Skill 1–3 memiliki cooldown. Serangan yang mengenai musuh mengisi meter untuk ultimate. Dinda dan Anggi dapat memulihkan sedikit HP dengan jurus bertahan. Yoga dapat dash dengan jurus kedua. Fatih bisa mendorong musuh menjauh atau menariknya dengan pusaran. Siklus jalan delapan frame bergerak mengikuti jarak yang ditempuh, dan efek suara langkah mengikuti pergantian kaki. Bos sesekali menangkis serangan dari depan. Ultimate bisa menembus tangkisan.

## Kontrol

| Aksi | Keyboard | Gamepad | Sentuh |
|---|---|---|---|
| Jalan | A / D | Stik kiri / D-pad | D-pad |
| Lompat | W | D-pad atas | Tombol atas |
| Pukul / tendang | J / K | Tombol utama 1 / 2 | Dua tombol serang |
| Guard | L | Shoulder | Guard |
| Skill 1 / 2 / 3 | U / I / P | Tombol utama 3 / 4 / pelatuk kanan | Skill 1 / 2 / 3 |
| Ultimate | O | Shoulder kanan | Ultimate |
| Jeda | Esc | Tombol jeda pada layar | Ikon jeda |

Kanvas logis 960 × 540 memakai pixel-art rendering. HUD menunjukkan HP, meter, cooldown, nomor wave, jumlah musuh, dan bar bos. Lobi dan kelima stage punya aransemen sendiri. Web Audio menyintesis efek tiap jurus dan ultimate berdasarkan elemen, termasuk letikan petir, cipratan air, dan pantulan gema. Suara mulai setelah interaksi pengguna dan dapat dimatikan.

## Aset dan animasi

Aset runtime ada di `public/game/`. Lima pahlawan punya delapan frame jalan, serta pose diam, lompat, dan jatuh. Pukulan dan tendangan tiap pahlawan dan bos bergantian sisi. Serangan sisi depan memakai 12 frame dan mengenai lawan pada frame ketujuh. Serangan sisi belakang memakai delapan frame dan mengenai lawan pada frame kelima. Ahmad dan Guntur Kabel punya tendangan tinggi. Fatih dan Bang Peluit punya tendangan putar. Pahlawan dan bos masing-masing punya empat frame tangkis serta 12 frame jurus, dengan VFX saat jurus dilepas. Preman dan bocil punya atlas kostum sesuai stage. Sprite bersenjata dan aset konsep lama tersimpan sebagai arsip. Stage berupa lima ilustrasi 16:9, termasuk tugu burung beo di Simpang Beo.

## Arsitektur dan deploy

- Next.js App Router dan React menangani menu, pemilihan, peta, HUD, hasil, pengaturan, dan penyimpanan progres.
- Phaser menangani gambar arena, sprite, VFX, animasi, dan fixed-step simulasi 60 Hz.
- Model `src/game/brawl.ts` menangani HP, wave, AI, cooldown, meter, dan status stage secara terpisah dari rendering.
- Musik dan efek suara dibuat lokal secara prosedural; game tidak memakai aset suara pihak ketiga.
- `output: 'export'` menghasilkan folder `out/` yang dapat dideploy di Vercel tanpa API route.

## Kriteria penerimaan saat ini

1. Pilihan lima hero terlihat dan masuk ke peta cerita.
2. Lima stage tersedia berurutan, masing-masing dengan tiga wave dan bos berbeda.
3. Bos tiap stage memiliki efek mekanis dan SFX/VFX yang dapat dikenali.
4. Bocil usil kabur setelah tertangkap; preman dan bos memakai animasi jatuh; KO hero menetap sebelum layar hasil.
5. Pahlawan bertarung dengan tangan kosong dan jurus elemen. Tiga skill dan satu ultimate tiap pahlawan dan bos punya animasi ancang-ancang, pelepasan, dan pemulihan.
6. Keyboard, gamepad, dan kontrol sentuh dapat memainkan cerita; jeda, mute, retry, dan progres lokal bekerja.
7. Dialog muncul saat tiba, setelah tiap gelombang, saat bos datang, dan setelah bos kalah; perpindahan stage punya petunjuk cerita.
8. Ending menampilkan kredit Ahmad Syah Lubis dan tautan LinkedIn, GitHub, Instagram, serta Gmail dari portofolionya.
9. `npm test`, `npm run typecheck`, dan `npm run build` lulus; hasil build berupa static export.

## Batasan dan tahap polish

Ilustrasi pose kunci belum setara sprite sheet animasi penuh dengan inbetween manual. Parallax terpisah, pengaturan volume per kanal, pemetaan ulang tombol, dan dialog bercabang belum diimplementasikan. Pengujian performa pada perangkat sentuh fisik serta deploy preview Vercel belum dilakukan.
