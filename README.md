# Tembung Adventure

Tembung Adventure adalah game aksi 2D pixel art untuk satu pemain. Pilih satu jagoan, lalu bereskan keributan dari tugu beo di Simpang Beo sampai jalan menuju Kualanamu. Latar game terinspirasi dari Deli Serdang, dengan dialog bernuansa obrolan sehari-hari di Medan.

![Empat jagoan Tembung Adventure di depan tugu beo](public/game/home/simpang-beo-cover.png)

## Cara main

1. Pilih jagoan dan tingkat kesulitan di peta, lalu mulai dari Simpang Beo.
2. Hadapi tiga gelombang anak buah, baca dialog di sela pertarungan, lalu lawan bosnya.
3. Menangkan pertarungan untuk membuka stage berikutnya. Browser menyimpan progres secara terpisah untuk tiap jagoan.

Pertarungan mengandalkan pukulan, tendangan, dan elemen tiap jagoan. Setiap jagoan dan bos punya tiga skill serta satu ultimate. Jauhi area yang ditandai saat bos menyiapkan jurus. Tunggu tangan bos turun setelah menangkis, atau tembus dengan ultimate. Lobi dan tiap stage punya musik sendiri. Saat dialog atau jeda, volume musik turun.

Pilih **Pecundang** (mudah), **Jagoan** (normal), atau **Pentolan** (sulit). HP preman dan bos di Pentolan naik 50% dari Jagoan, dan bos lebih sering pakai jurus. Menang lawan bos di Kualanamu untuk membuka **Abang Abangan Koncet** (sangat sulit) bagi semua jagoan.

Bar jurus di bawah arena menunjukkan tombol, nama, dan waktu tunggu tiap skill. Ultimate terisi saat serangan mengenai preman atau bos. Kamu bisa menekan tombol keyboard atau langsung mengetuk kartu jurus yang bertanda **Siap**.

### Jagoan

| Jagoan | Elemen | Skill 1 / 2 / 3 dan ultimate |
| --- | --- | --- |
| Ahmad | Api | Tinju Bara / Luncur Pijar / Sembur Bara / **Lingkar Bara** |
| Yoga | Petir | Sambar Garis / Langkah Tegangan / Sambar Langit / **Jaring Kilat** |
| Anggi | Tanah | Retak Tanah / Teguh / Dorong Batu / **Gempa Gambir** |
| Dinda | Air | Arus Datar / Tirai Air / Pusaran Parit / **Arus Balik** |
| Fatih | Angin | Hembus Samping / Putar Angin / Tarik Pusaran / **Langit Berputar** |

### Stage

| Lokasi | Bos | Jurus khas | Kostum anak buah |
| --- | --- | --- | --- |
| Simpang Beo | Bang Peluit | Tiupan Peluit | Rompi dan jaket oranye dengan peluit |
| Lau Dendang | Si Rawa | Pusaran Kanal | Jas hujan hijau kebiruan dan sepatu bot |
| Tembung | Guntur Kabel | Sengat Kabel | Baju teknisi dan kacamata pelindung |
| Pajak Gambir | Damar Peti | Hantam Peti | Celemek pasar dan pelindung dari peti |
| Jalan menuju Kualanamu dari Batang Kuis | Arga Gema | Gelombang Gema | Jaket ungu dan headphone |

### Kontrol keyboard

| Aksi | Tombol |
| --- | --- |
| Jalan kiri / kanan | `A` / `D` |
| Lompat | `W` |
| Merunduk | `S` |
| Pukul / tendang | `J` / `K` |
| Tahan serangan | `L` |
| Skill 1 / 2 / 3 | `U` / `I` / `P` |
| Ultimate saat meter penuh | `O` |
| Jeda | `Esc` |

Gamepad dan tombol layar sentuh juga tersedia. Di HP, gunakan tombol arah berbentuk silang di kiri dan tombol bertarung di kanan. Tekan **Layar penuh** di arena untuk memperbesar tampilan. Musik mulai setelah interaksi pertama. Tekan ikon ♪ untuk mematikan atau menyalakan suara.

## Jalankan lokal

Proyek ini memakai Next.js, TypeScript, Phaser, dan Web Audio. Gunakan Node.js 24 dan npm untuk menjalankan game serta tes.

```bash
git clone https://github.com/AhmadSyahLubis/Tembung-Adventure.git
cd Tembung-Adventure
npm ci
npm run dev
```

Buka [localhost:3000](http://localhost:3000).

## Validasi dan deploy

```bash
npm test
npm run typecheck
npm run build
```

Next.js mengekspor hasil build ke folder `out/`. Untuk deploy, impor repo ini ke Vercel sebagai proyek Next.js. Game berjalan di browser dan tidak membutuhkan backend atau variabel lingkungan.

## Dokumentasi dan kredit

- [PRD](docs/PRD.md) memuat alur cerita, mekanik pertarungan, dan rincian tiap stage.
- [Manifest aset](assets/README.md) memuat daftar ilustrasi, sprite, dan sumber aset.

Dibuat oleh Ahmad Syah Lubis. [Profil GitHub](https://github.com/AhmadSyahLubis)
