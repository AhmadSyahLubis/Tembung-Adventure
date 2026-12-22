# Tembung Adventure

**[Main di browser](https://tembungadventure.vercel.app/)** · [Cara main](#cara-main) · [Kontrol](#kontrol) · [Jalankan lokal](#jalankan-lokal)

Sore di Simpang Beo, suara peluit dari dekat tugu bikin orang putar balik. Pilih satu dari lima jagoan dan ikuti petunjuk sampai Kualanamu. Di Musim 2, bantu warga Kopdes Merah Putih melacak kiriman beras yang tertahan.

Tembung Adventure adalah game aksi 2D pixel art untuk satu pemain. Arenanya terinspirasi dari Deli Serdang, dengan dialog bergaya obrolan sehari-hari di Medan.

[![Sampul Tembung Adventure dengan para jagoan di depan tugu burung beo](public/game/home/simpang-beo-cover.png)](https://tembungadventure.vercel.app/)

## Cara main

1. Tekan **Mulai Cerita**, pilih jagoan, lalu atur tingkat kesulitan di peta. Petualangan mulai di Simpang Beo.
2. Bereskan **tiga gelombang anak buah** di setiap stage. Preman menyerang dengan gaya kru bosnya. Bocil usil bisa mengurangi meter ultimate dan kabur saat tertangkap. Di sela gelombang, HP pulih sedikit dan warga memberi petunjuk.
3. Hadapi **mini-bos** di gelombang keempat. Tiap stage punya satu mini-bos dengan jurus khas.
4. **Kalahkan bos utama** di gelombang kelima untuk membuka tempat berikutnya. Setelah menang di Kualanamu, pilih **Lanjut Musim 2** untuk berangkat ke Kopdes Merah Putih. Kalahkan bos Gudang Rantai untuk melihat ending jagoan yang dipilih. Stage yang sudah terbuka bisa dimainkan ulang.

Pukul, tendang, dan pakai jurus saat kartunya bertanda **Siap**. Serangan yang mengenai preman atau bos mengisi meter ultimate. Saat ada tanda di tanah, lihat area mana yang menyala. Jauhi bagian itu, lompati serangan rendah, atau bersiap menangkis. Kalau bos sedang menahan serangan dari depan, tunggu tangannya turun atau tembus dengan ultimate.

Pukulan dan tendangan bergantian antara tangan atau kaki depan dan belakang. Ahmad dan Guntur Kabel punya tendangan tinggi. Fatih dan Bang Peluit memutar badan pada salah satu tendangannya. Arah serangan terkunci sejak ancang-ancang, jadi ada waktu buat mundur atau menangkis tendangan bos.

Progres disimpan **per jagoan** di browser yang kamu pakai. Gunakan browser dan profil yang sama untuk melanjutkan petualangan.

## Pilih jagoan

![Ahmad dengan elemen api, Yoga petir, Anggi tanah, Dinda air, dan Fatih angin](docs/media/pilihan-jagoan.jpg)

| Jagoan | Gaya bertarung | Skill 1 · 2 · 3 | Ultimate |
| --- | --- | --- | --- |
| **Ahmad** · Api | Maju dekat dengan tinju dan serbuan api. | Tinju Bara · Luncur Pijar · Sembur Bara | Lingkar Bara |
| **Yoga** · Petir | Menyambar dari jauh dan berpindah cepat dengan dash. | Sambar Garis · Langkah Tegangan · Sambar Langit | Jaring Kilat |
| **Anggi** · Tanah | Punya HP paling banyak. Bisa memulihkan sedikit HP dan mendorong musuh. | Retak Tanah · Teguh · Dorong Batu | Gempa Gambir |
| **Dinda** · Air | Menyerang dari jarak menengah, berlindung dengan tirai air, dan menarik musuh. | Arus Datar · Tirai Air · Pusaran Parit | Arus Balik |
| **Fatih** · Angin | Cepat mengatur jarak dengan hembusan, dorongan ke dua arah, dan pusaran. | Hembus Samping · Putar Angin · Tarik Pusaran | Langit Berputar |

## Musim 1 · Simpang Beo sampai Kualanamu

![Latar arena kanal Lau Dendang dan lapak pasar Pajak Gambir](docs/media/latar-arena.jpg)

| Stage | Mini-bos & jurusnya | Bos utama | Yang perlu diperhatikan |
| --- | --- | --- | --- |
| [Simpang Beo](public/game/stages/simpang-beo.png) | **Jali Palang** · Sapu Palang | **Bang Peluit** | Tiupan anginnya mendorongmu keluar dari jarak serang. |
| [Lau Dendang](public/game/stages/lau-dendang.png) | **Murni Katup** · Sembur Katup | **Si Rawa** | Pusaran Kanal bikin langkahmu melambat. |
| [Tembung](public/game/stages/tembung.png) | **Rizal Sekring** · Jepit Sekring | **Guntur Kabel** | Sengat Kabel bisa menguras meter ultimate. |
| [Pajak Gambir](public/game/stages/pajak-gambir.png) | **Udin Timbang** · Banting Bandul | **Damar Peti** | Hantam Peti masih bisa mengurangi HP saat ditangkis. |
| [Kualanamu](public/game/stages/kualanamu.png) | **Bram Frekuensi** · Sela Frekuensi | **Arga Gema** | Gelombang Gema memberi serangan susulan. |

## Musim 2 · Kopdes Merah Putih sampai Gudang Rantai

| Stage | Mini-bos & jurusnya | Bos utama | Yang perlu diperhatikan |
| --- | --- | --- | --- |
| 06 · [Kopdes Merah Putih](public/game/stages/kopdes-merah-putih.png) | **Siska Meterai** · Stempel Silang | **Raksa Segel** | Cap Kembar menandai dua titik. Sela di tengah bisa dipakai untuk menghindar. |
| 07 · [Penggilingan Padi](public/game/stages/penggilingan-padi.png) | **Rojali Ayak** · Ayak Balik | **Rudi Giling** | Lompati Sabuk Sekam dan jauhi tepi Pusaran Gilingan. |
| 08 · [Bengkel Angkutan](public/game/stages/bengkel-angkutan.png) | **Maya Kompresor** · Tekan Piston | **Jaka Dinamo** | Kutub Ganda menguras meter di dua titik sambaran. |
| 09 · [Dermaga Sungai](public/game/stages/dermaga-sungai.png) | **Sabar Tali** · Simpul Balik | **Nurdin Arus** | Jauhi cincin Pasang Sungai. Bagian tengahnya aman. |
| 10 · [Gudang Rantai](public/game/stages/gudang-rantai.png) | **Vera Palet** · Pantul Rak | **Seno Rantai** | Gema Antarrak meninggalkan dentuman susulan jika mengenai jagoan. |

Lagu tema **Maju Lagi** diputar di lobi setelah interaksi pertama. Tekan **Putar lagu** di beranda jika lagu belum terdengar. Tiap stage punya musik sendiri, dan bunyi jurus mengikuti elemennya. Web memakai file musik arena dan efek suara yang sama dengan versi Flutter. Latar Kualanamu mengambil suasana jalan menuju bandara dari arah Batang Kuis. [Lirik lagu lobi](assets/maju-lagi.md)

## Tingkat kesulitan

| Mode | Bedanya |
| --- | --- |
| **Pecundang** | Musuh lebih cepat tumbang, bos lebih jarang pakai jurus, dan HP pulih lebih banyak antar gelombang. |
| **Jagoan** | Tingkat normal dan pilihan awal saat pertama main. |
| **Pentolan** | Preman dan bos punya sekitar 50% HP lebih banyak dari Jagoan. Bos lebih sering pakai skill dan ultimate. |
| **Abang Abangan Koncet** | Musuh paling tebal, bos paling agresif, dan pemulihan HP lebih sedikit. Terbuka untuk semua jagoan di browser itu setelah kamu menang di Kualanamu. |

## Kontrol

Sambung tiga serangan dengan menekan tombol berurutan. Tombol berikutnya bisa ditekan sebelum animasi sekarang selesai.

| Urutan | Penutup |
| --- | --- |
| `J J K` | **Tendang Dorong** mendorong lawan menjauh. |
| `J K J` | **Tinju Susulan** bikin lawan oleng lebih lama. |
| `K J K` | **Sapu Balik** bisa mengenai beberapa musuh di depan. |

Tangkis atau menjauh saat bos mulai menyambung serangan.

| Aksi | Keyboard | Gamepad dengan pemetaan standar |
| --- | --- | --- |
| Jalan kiri / kanan | `A` / `D` | Stik kiri atau D-pad kiri / kanan |
| Lompat / merunduk | `W` / `S` | D-pad atas / bawah |
| Pukul / tendang | `J` / `K` | A / B (× / ○) |
| Tahan serangan | `L` | LB (L1) |
| Skill 1 / 2 / 3 | `U` / `I` / `P` | X / Y / RT (□ / △ / R2) |
| Ultimate | `O` | RB (R1) |
| Jeda | `Esc` | Tombol **Jeda** di layar |

Di HP, putar layar ke **landscape** saat diminta. Kalau layar kembali tegak saat bertarung, permainan dijeda sampai layar mendatar lagi. Pakai D-pad di kiri dan tombol pukul, tendang, serta tahan di kanan. Ketuk S1, S2, S3, atau ULT di busur tombol kanan untuk memakai jurus. Tekan **Layar penuh** supaya arena mengisi layar. Pada browser yang membatasi fullscreen, arena mengisi ruang halaman yang tersedia. Musik mulai setelah interaksi pertama dan bisa diatur lewat tombol **Suara**.

![Cuplikan Fatih di arena Simpang Beo pada layar HP mendatar, dengan D-pad di kiri dan kartu jurus di bawah](docs/media/gameplay-hp.jpg)

## Jalankan lokal

Siapkan **Node.js 24** dan **npm**, lalu jalankan dari terminal.

```bash
git clone https://github.com/AhmadSyahLubis/Tembung-Adventure.git
cd Tembung-Adventure
npm ci
npm run dev
```

Buka [localhost:3000](http://localhost:3000) dan tekan **Mulai Cerita**.

### Tes dan build

| Perintah | Hasil |
| --- | --- |
| `npm test` | Menjalankan tes mekanik permainan, animasi, dan alur cerita dengan Vitest. |
| `npm run typecheck` | Memeriksa tipe TypeScript. |
| `npm run build` | Menghasilkan situs statis di `out/`. |

### Deploy ke Vercel

Impor repo ke Vercel, gunakan **Next.js** sebagai framework preset, dan pilih root repo sebagai direktori proyek. Build Command memakai `npm run build`. Game berjalan di browser tanpa backend atau variabel lingkungan tambahan. [Panduan impor repo Vercel](https://vercel.com/docs/git) · [Panduan static export Next.js](https://nextjs.org/docs/app/guides/static-exports)

## Struktur proyek

| Lokasi | Isi |
| --- | --- |
| [`app/`](app/) dan [`src/components/`](src/components/) | Halaman Next.js, pemilihan jagoan, peta, dialog, HUD, dan kontrol sentuh. |
| [`src/game/`](src/game/) | Arena Phaser, simulasi pertarungan, data jagoan dan bos, serta musik dan SFX dari Web Audio. |
| [`public/game/`](public/game/) | Ilustrasi stage, sprite animasi, dan efek jurus. |
| [`docs/PRD.md`](docs/PRD.md) | Rancangan alur, aturan pertarungan, dan detail tiap stage. |
| [`assets/README.md`](assets/README.md) | Manifest ilustrasi dan sprite. |

## Kredit

Dibuat oleh **Ahmad Syah Lubis**. Kredit lengkap juga tampil di akhir mode cerita. [GitHub Ahmad Syah Lubis](https://github.com/AhmadSyahLubis)
