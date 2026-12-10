# PRD — Gema Tembung

**Versi:** 2.1 · **Tanggal:** 10 Desember 2026 · **Status:** playable

## Ringkasan

Gema Tembung adalah game aksi 2D pixel art untuk browser. Pemain memilih satu dari empat pahlawan, menjalani lima stage berurutan, mengatasi tiga gelombang pengacau di tiap stage, lalu melawan bos khas lokasi. Arah visual terinspirasi oleh rasa permainan pixel art pada tiga referensi pengguna; karakter, latar, cerita, musik, dan efek dibuat orisinal.

Game memakai Next.js, Phaser, TypeScript, dan Web Audio. `next build` menghasilkan situs statis untuk Vercel. Progres tersimpan per karakter di browser melalui `localStorage`; tidak ada akun atau server gameplay.

## Tujuan pengalaman

- Pemain langsung memilih satu pahlawan dan mengerti urutan lima lokasi.
- Tiap stage terasa seperti perjalanan menembus kerumunan sebelum bos, bukan duel PvP.
- Empat pahlawan berbeda pada kecepatan, HP, elemen, jangkauan skill, dan tampilan.
- Setiap bos punya siluet, elemen, efek serangan, dan dampak mekanis sendiri.
- Kalah memberi retry stage; menang membuka stage berikutnya dan akhirnya ending karakter.

## Alur utama

**Menu → pilih pahlawan → peta → adegan pembuka → stage (gelombang 1–3, dialog di antaranya, bos) → adegan setelah bos → hasil → stage berikutnya → ending dan kredit.** Peta memungkinkan mengulang stage yang sudah terbuka. HP pulih sedikit antarwave. Bos harus tumbang dan pose jatuhnya selesai sebelum hasil kemenangan tampil. Dialog menggunakan ragam Indonesia sehari-hari dengan sentuhan Medan yang wajar.

Gelombang berisi preman dewasa dan bocil usil dengan variasi elemen sesuai bos daerahnya. Bocil usil mengganggu meter dan berlari keluar arena saat tertangkap; tidak memakai animasi KO. Preman dan bos memiliki pukulan, tendangan, serta jurus khas stage. Mereka terkena hit, lalu jatuh dengan animasi bertahap. Tidak ada kekerasan grafis. Preman berpeluang menjatuhkan golok atau pentungan; bos selalu menjatuhkan salah satunya secara acak. Pickup otomatis saat didekati, meningkatkan pukulan selama enam kali pakai, dan dapat dibawa ke stage berikutnya jika tersisa.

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

| Karakter | Identitas | Elemen | HP | Gaya | Skill 1 / Skill 2 / Ultimate |
|---|---|---|---:|---|---|
| **Ahmad** | Montir Tembung | Api | 100 | Cepat, jarak dekat | Tinju Bara / Luncur Pijar / Lingkar Bara |
| **Dinda** | Kurir Lau Dendang | Air | 95 | Jarak menengah | Arus Datar / Tirai Air / Arus Balik |
| **Fatih Anggi** | Pekerja pasar | Tanah | 120 | Tangguh, lambat | Retak Tanah / Teguh / Gempa Gambir |
| **Yoga** | Teknisi Batang Kuis | Petir | 90 | Sangat cepat | Sambar Garis / Langkah Tegangan / Jaring Kilat |

Pukul dan tendang punya jangkauan serta tempo berbeda. Jurus 1 dan 2 memiliki cooldown. Jurus pamungkas tersedia saat meter 100; hit pada musuh menaikkan meter. Dinda dan Fatih Anggi dapat memulihkan sedikit HP dengan jurus bertahan. Yoga dapat dash dengan jurus kedua. Gerak dasar meliputi jalan dengan dua langkah bergantian, lompat, guard, reaksi terkena pukulan, dan jatuh.

## Kontrol

| Aksi | Keyboard | Gamepad | Sentuh |
|---|---|---|---|
| Jalan | A / D | Stik kiri / D-pad | D-pad |
| Lompat | W | D-pad atas | Tombol atas |
| Pukul / tendang | J / K | Tombol utama 1 / 2 | Dua tombol serang |
| Guard | L | Shoulder | Guard |
| Skill 1 / 2 | U / I | Tombol utama 3 / 4 | Skill 1 / 2 |
| Ultimate | O | Shoulder kanan | Ultimate |
| Jeda | Esc | Tombol jeda pada layar | Ikon jeda |

Kanvas logis 960 × 540 memakai pixel-art rendering. HUD menunjukkan HP, meter, cooldown, nomor wave, jumlah musuh, dan bar bos. Musik stage serta SFX pukul, tendang, skill elemen, guard, hit, KO, kabur, dan pergantian wave disintesis melalui Web Audio. Suara mulai setelah interaksi pengguna dan dapat dimatikan.

## Aset dan animasi

Semua aset visual ada di `assets/concept/` dengan salinan runtime di `public/game/`. Empat hero punya ilustrasi idle, dua pose langkah, lompat, pukul, tendang, jatuh, serta enam belas pose pukul dan tendang bersenjata yang memperlihatkan golok atau pentungan langsung di genggaman. Musuh memiliki ilustrasi dasar dan atlas empat frame untuk langkah kaki bergantian, pukul, serta tendang/prank: preman, bocil usil, dan lima bos. Tiap bos juga punya pose jurus sendiri. Golok dan pentungan digambar sebagai SVG orisinal. Stage berupa lima ilustrasi 16:9, termasuk tugu burung beo pada Simpang Beo. Gerak memakai pose kunci, transisi visual, dan kurva posisi; sprite sheet produksi dengan inbetween tiap gerak masih menjadi peningkatan kualitas berikutnya.

## Arsitektur dan deploy

- Next.js App Router dan React menangani menu, pemilihan, peta, HUD, hasil, pengaturan, dan penyimpanan progres.
- Phaser menangani gambar arena, sprite, VFX, animasi, dan fixed-step simulasi 60 Hz.
- Model `src/game/brawl.ts` menangani HP, wave, AI, cooldown, meter, dan status stage secara terpisah dari rendering.
- Musik dan efek suara dibuat lokal secara prosedural; game tidak memakai aset suara pihak ketiga.
- `output: 'export'` menghasilkan folder `out/` yang dapat dideploy di Vercel tanpa API route.

## Kriteria penerimaan saat ini

1. Pilihan empat hero terlihat dan masuk ke peta cerita.
2. Lima stage tersedia berurutan, masing-masing dengan tiga wave dan bos berbeda.
3. Bos tiap stage memiliki efek mekanis dan SFX/VFX yang dapat dikenali.
4. Bocil usil kabur setelah tertangkap; preman dan bos memakai animasi jatuh; KO hero menetap sebelum layar hasil.
5. Preman dan bos dapat menjatuhkan senjata; golok/pentungan terlihat di lantai, terambil, dipegang saat bergerak, tetap di genggaman saat pukul dan tendang, dan habis setelah enam pukulan bersenjata.
6. Keyboard, gamepad, dan kontrol sentuh dapat memainkan cerita; jeda, mute, retry, dan progres lokal bekerja.
7. Dialog muncul saat tiba, setelah tiap gelombang, saat bos datang, dan setelah bos kalah; perpindahan stage punya petunjuk cerita.
8. Ending menampilkan kredit Ahmad Syah Lubis dan tautan LinkedIn, GitHub, Instagram, serta Gmail dari portofolionya.
9. `npm test`, `npm run typecheck`, dan `npm run build` lulus; hasil build berupa static export.

## Batasan dan tahap polish

Ilustrasi pose kunci belum setara sprite sheet animasi penuh dengan inbetween manual. Parallax terpisah, pengaturan volume per kanal, pemetaan ulang tombol, dan dialog bercabang belum diimplementasikan. Pengujian performa pada perangkat sentuh fisik serta deploy preview Vercel belum dilakukan.
