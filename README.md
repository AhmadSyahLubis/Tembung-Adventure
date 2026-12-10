# Gema Tembung

Game aksi 2D pixel art berbentuk cerita. Pilih Ahmad, Yoga, Fatih Anggi, atau Dinda; lewati tiga gelombang pengacau dan satu bos pada masing-masing dari lima lokasi Deli Serdang. Tiap gelombang diselingi dialog warga, bocil, atau bos dengan bahasa sehari-hari. Preman dan bos dapat menjatuhkan golok atau pentungan; bocil usil kabur saat tertangkap. Senjata terlihat di genggaman dan punya pose serang tersendiri untuk tiap jagoan.

## Jalankan lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Kontrol: A/D jalan, W lompat, J pukul, K tendang, L guard, U/I jurus, O jurus pamungkas, Esc jeda. Gamepad dan tombol sentuh tersedia. Musik dimulai setelah interaksi pertama; tombol ♪ mengatur mute.

## Validasi dan deploy

```bash
npm test
npm run typecheck
npm run build
```

Build menghasilkan `out/` melalui Next.js static export. Proyek dapat diimpor ke Vercel sebagai Next.js tanpa backend. Progres stage tersimpan di `localStorage` per pahlawan.

Spesifikasi lengkap: [PRD](docs/PRD.md). Asal dan daftar aset: [manifest aset](assets/README.md).
