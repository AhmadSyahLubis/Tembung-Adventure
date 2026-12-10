# Gema Tembung

Gema Tembung adalah game aksi 2D pixel art untuk satu pemain. Pilih satu jagoan, lalu bereskan keributan dari tugu beo di Simpang Beo sampai jalan menuju Kualanamu. Latar game terinspirasi dari Deli Serdang, dengan dialog bernuansa obrolan sehari-hari di Medan.

![Ilustrasi Simpang Beo dengan tugu burung beo saat sore](public/game/stages/simpang-beo.png)

## Cara main

1. Pilih jagoan dan mulai dari Simpang Beo.
2. Hadapi tiga gelombang anak buah, baca dialog di sela pertarungan, lalu lawan bosnya.
3. Menangkan pertarungan untuk membuka stage berikutnya. Browser menyimpan progres secara terpisah untuk tiap jagoan.

Dekati golok atau pentungan yang jatuh untuk mengambilnya. Senjata memperkuat pukulan selama enam kali pakai dan tetap terlihat di genggaman saat menendang. Lobi dan tiap stage punya musik sendiri. Saat dialog atau jeda, volume musik turun. Pukulan, tendangan, serta jurus punya efek suara masing-masing.

### Jagoan

| Jagoan | Elemen | Gaya main |
| --- | --- | --- |
| Ahmad | Api | Serangan cepat dari jarak dekat |
| Yoga | Petir | Sambaran jarak jauh dan gerak cepat |
| Fatih Anggi | Tanah | Tahan pukul dan bisa memulihkan HP dengan Teguh |
| Dinda | Air | Menjaga jarak dan bertahan dengan Tirai Air |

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
| Pukul / tendang | `J` / `K` |
| Tahan serangan | `L` |
| Jurus 1 / 2 | `U` / `I` |
| Jurus pamungkas | `O` |
| Jeda | `Esc` |

Gamepad dan tombol layar sentuh juga tersedia. Musik mulai setelah interaksi pertama. Tekan ikon ♪ untuk mematikan atau menyalakan suara.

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
