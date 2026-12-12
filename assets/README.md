# Paket aset konsep — Tembung Adventure

Gambar dalam folder ini dibuat khusus untuk Tembung Adventure menggunakan **imagegen bawaan** pada 10 Desember 2026. Tiga tangkapan layar dari pengguna menjadi acuan genre, perspektif, dan pixel art. Aset runtime tersedia di `public/game/`. ID progres `raka`, `nala`, `bima`, dan `sari` dipakai untuk Ahmad, Dinda, Anggi, dan Yoga. Fatih memakai ID progres `fatih`.

## Manifest

| ID | File | Ukuran | Pemakaian awal |
|---|---|---:|---|
| stage-01 | [Simpang Beo](concept/stages/01-simpang-beo.png) | 1672 × 941 RGB | Varian stage 1 |
| stage-01b | [Simpang Beo dengan tugu beo](concept/stages/01b-simpang-beo-tugu.png) | 1672 × 941 RGB | Latar default stage 1 |
| stage-02 | [Lau Dendang](concept/stages/02-lau-dendang.png) | 1672 × 941 RGB | Latar statis stage 2 |
| stage-03 | [Tembung](concept/stages/03-tembung.png) | 1672 × 941 RGB | Latar statis stage 3 |
| stage-04 | [Pajak Gambir](concept/stages/04-pajak-gambir.png) | 1672 × 941 RGB | Latar statis stage 4 |
| stage-05 | [Kualanamu](concept/stages/05-kualanamu.png) | 1672 × 941 RGB | Latar statis stage 5 |
| fighter-ahmad | [Ahmad](concept/fighters/raka-bara.png) | 1199 × 1312 RGBA | Pilih karakter / acuan sprite |
| fighter-dinda | [Dinda](concept/fighters/nala-ombak.png) | 1217 × 1293 RGBA | Pilih karakter / acuan sprite |
| fighter-anggi | [Anggi](concept/fighters/bima-tanah.png) | 1246 × 1262 RGBA | Pilih karakter / acuan sprite |
| fighter-yoga | [Yoga](concept/fighters/yoga-kilat.png) | RGBA | Pilih karakter / acuan sprite |
| fighter-fatih | [Fatih](../public/game/fighters/fatih-angin.png) | RGBA | Pilih karakter, idle, dan adegan cerita |

### Aset gameplay tambahan

| Kelompok | File | Pemakaian |
|---|---|---|
| Pose hero | `concept/fighters/poses/{raka,nala,bima,yoga}-{walk,walk2,jump,punch,kick,ko}.png` | Lompat, serang, KO, dan arsip dua pose jalan lama |
| Pose dasar Fatih | `public/game/fighters/poses/fatih-{jump,punch,ko}.png` | Lompat, pukul, dan rebah |
| Siklus jalan | `public/game/fighters/walk/` | Delapan pose per jagoan. Setiap kaki bergantian kontak, menahan beban, lewat, dan terangkat. |
| Pukul dan tendang dari sisi depan | `public/game/{fighters,enemies}/melee/{id}-{punch,kick}.webp` | 12 pose per serangan dalam sel 384 × 384. Frame ketujuh bertepatan dengan hantaman. |
| Pukul dan tendang dari sisi belakang | `public/game/{fighters,enemies}/melee/{id}-rear.webp` | Dua baris pertama memuat delapan pose pukulan. Dua baris berikutnya memuat delapan pose tendangan. Sel 448 × 384 dan hantaman pada pose kelima dari tiap serangan. |
| Tendangan lama | `public/game/fighters/kick/` | Arsip delapan pose tendang per jagoan dalam sel 448 × 448. |
| Tangkis | `public/game/{fighters,enemies}/guard/` | Empat pose per jagoan dan bos dalam sel 448 × 448. Kedua lengan terangkat secara bertahap dan kembali turun saat tangkis selesai. |
| Pose jurus | `public/game/{fighters,enemies}/skills/` | Empat kolom untuk skill 1–3 dan ultimate. Tiga baris untuk ancang-ancang, pelepasan, dan pemulihan. |
| Pose bos tumbang | `public/game/enemies/defeat/{peluit,rawa,kabel,peti,gema}/` | Empat frame per bos dari oleng hingga rebah. Frame rebah juga dipakai di dialog setelah bos kalah. |
| Pose senjata hero | `concept/fighters/poses/{raka,nala,bima,yoga}-{golok,pentungan}-{punch,kick}.png` | Enam belas pose tersimpan sebagai arsip aset |
| Musuh umum | [Preman](concept/enemies/preman.png), [bocil usil](concept/enemies/bocil-usil.png) | Tiga gelombang awal tiap stage; bocil kabur saat tertangkap |
| Atlas gerak musuh | `concept/enemies/{preman,bocil-usil,boss-peluit,boss-rawa,boss-kabel,boss-peti,boss-gema}-moves.png` | Empat frame per musuh: langkah kiri, langkah kanan, pukul, tendang atau prank |
| Bos stage | [Bang Peluit](concept/enemies/boss-peluit.png), [Si Rawa](concept/enemies/boss-rawa.png), [Guntur Kabel](concept/enemies/boss-kabel.png), [Damar Peti](concept/enemies/boss-peti.png), [Arga Gema](concept/enemies/boss-gema.png) | Musuh akhir kelima stage |
| Pose jurus bos | `concept/enemies/boss-{peluit,rawa,kabel,peti,gema}-attack.png` | Frame serang khas bos dengan transisi blend |
| Senjata | [Golok](concept/weapons/golok.svg), [pentungan](concept/weapons/pentungan.svg) | Arsip SVG |

Pose hero, musuh, dan senjata tambahan dibuat dengan mengedit aset konsep orisinal masing-masing melalui imagegen agar identitas visual tetap konsisten. PNG hero dan bos memakai transparansi. Dua SVG senjata dibuat langsung sebagai vektor. Musik stage dan efek suara disintesis melalui Web Audio. Lagu tema lobi diputar dari MP3 lokal. [Lirik Maju Lagi](maju-lagi.md) · [Arsip Hei, Tembung!](hei-tembung.md)

### Kostum kroco per stage

Sprite baru berada di `public/game/enemies/crews/`, dikelompokkan menurut bos. Tiap folder berisi atlas `preman.png`, atlas `bocil.png`, dan `portrait.png` yang memakai pose diam bocil untuk adegan cerita. Tiap atlas transparan berukuran 1536 × 1024 dengan enam frame 512 × 512.

| Kru | Arahan kostum untuk ImageGen |
| --- | --- |
| `peluit` | Rompi oranye reflektif dan peluit untuk preman. Jaket dan topi oranye serta peluit mainan untuk bocil. |
| `rawa` | Jas hujan hijau, celemek karet, dan sepatu bot untuk preman. Ponco, topi ember, dan perahu kertas untuk bocil. |
| `kabel` | Baju kerja dengan aksen kuning, sarung tangan, dan gulungan kabel untuk preman. Jaket kuning, kacamata, dan remote mainan untuk bocil. |
| `peti` | Kemeja kotak-kotak, celemek pasar, dan pelindung lengan dari kayu untuk preman. Kaos garis, celemek, dan mainan kayu untuk bocil. |
| `gema` | Jaket hitam berpanel ungu dan headphone untuk preman. Hoodie ungu, headphone, dan speaker kecil untuk bocil. |

Atlas dibuat dengan ImageGen bawaan menggunakan sprite lama sebagai acuan gaya. Urutan frame preman adalah diam, langkah kiri, langkah kanan, pukul, tendang, dan jurus. Urutan frame bocil adalah diam, langkah kiri, langkah kanan, usil, lari, dan kaget.

Setiap kru juga punya `preman-fall.png`. ImageGen memakai kostum preman aslinya sebagai acuan untuk menggambar pose oleng, lutut ambruk, mendarat, dan rebah. Empat frame disusun dalam sel transparan 576 × 576. Bocil memakai pose kaget lalu bergantian memakai pose kaki saat berlari menjauh.

### Animasi jagoan dan jurus

ImageGen memakai potret orisinal tiap karakter sebagai acuan wajah, kostum, dan pixel art. Untuk jalan, setiap lembar menggambarkan dua langkah penuh dengan ayunan lengan dan kaki yang berlawanan. Untuk jurus, setiap lembar memuat empat gerakan sesuai elemen karakter, dari ancang-ancang hingga pulih. Frame dikemas ke sel transparan 448 × 448 dengan garis pijakan yang sama. Efek api, petir, air, tanah, angin, dan gema digambar saat jurus dilepas.

Atlas bos tumbang digambar dengan ImageGen dari potret bos masing-masing. Urutan pose dimulai dari oleng, lutut ambruk, badan menyentuh tanah, lalu rebah. Empat frame ditata dalam sel 576 × 576 dengan pijakan yang sama. Potongan frame terakhir disimpan sebagai `grounded.png` untuk dialog.

### Efek jurus dan ilustrasi menu

- `public/game/effects/fighters/` dan `public/game/effects/bosses/` berisi sepuluh atlas ImageGen. Empat kolom mengikuti urutan skill 1, skill 2, skill 3, dan ultimate. Baris pertama adalah efek saat jurus dilepas, baris kedua adalah versi yang mulai buyar. Ukuran tiap sel 384 × 384.
- `public/game/home/simpang-beo-cover.png` adalah ilustrasi ImageGen untuk menu. Susunan memakai tugu dan empat desain jagoan dari aset game sebagai acuan.
- Judul menu memakai Barlow Condensed Black yang dihosting bersama game. [Lisensi font](../app/fonts/barlow-OFL.txt)

## Prompt final

Semua permintaan menggunakan built-in `image_gen__imagegen`; `transparent_background` bernilai `false` untuk stage dan `true` untuk karakter. Teks berikut adalah prompt yang dipakai agar arah visual dapat direproduksi.

### Stage 1 — Simpang Beo

> Use case: stylized-concept. Asset type: original 2D fighting game stage background, stage 1 of 5. Primary request: Simpang Beo street junction in Lau Dendang, Deli Serdang, Indonesia, reimagined as an original side-view pixel-art arena. Wide horizontal 16:9 composition; empty central fighting lane occupying lower 30%, visual depth through three parallax-like layers; small roadside food stalls, junction road signs without legible text, motorbikes parked far in background, electrical wires, warm late afternoon light, subtle local neighborhood character. Detailed hand-crafted 16-bit inspired pixel art with crisp block clusters and limited palette, strong silhouettes, rich but controlled detail. No characters, no combat, no HUD, no logos, no watermark, no copied objects or compositions from the provided reference screenshots. Leave foreground clear for two fighters.

### Varian stage 1 — Tugu burung beo

> Use case: stylized-concept. Asset type: additional original 2D fighting game stage background variant for Simpang Beo, Lau Dendang, Deli Serdang. Wide horizontal 16:9 side-view pixel-art arena. Essential landmark: a clearly visible statue of one dark myna/parrot-like bird perched on top of a tall simple white roadside pillar at the junction, approximately mid-background center-left, inspired by local descriptions of the Simpang Beo landmark; the bird and white pillar must be unmistakable yet not block the fighters. Road junction, modest roadside stalls, electrical wires, motorbikes far away, Indonesian neighborhood trees, warm late afternoon. Lower 30% is a clean level fighting ground for two characters. Handcrafted 16-bit-inspired pixel art, crisp square pixel clusters, restrained colors and layered depth, consistent with an original arcade fighting game. No characters, no HUD, no legible text, no real logos, no watermark. Do not depict the unrelated large Beo monuments of Tebing Tinggi or Pematangsiantar; do not copy a photo or the user's game reference compositions.

Deskripsi lama tentang Simpang Beo menyebut patung burung beo di atas tiang putih di tepi simpang; itu menjadi inspirasi varian ini, bukan klaim bentuk tugu saat ini. [Catatan warga (2012)](https://novitasarisimamora.blogspot.com/2012/04/).

### Stage 2 — Lau Dendang

> Use case: stylized-concept. Asset type: original 2D fighting game stage background, stage 2 of 5. Lau Dendang, Deli Serdang: a village-edge canal crossing with a narrow concrete bridge, lush banana trees, modest houses, rice-field hints, humid dusk after rain, blue-green reflections. Wide horizontal 16:9 side-view arena, completely empty lower 30% fighting plane, readable three-depth-layer composition, precise richly detailed handcrafted 16-bit-inspired pixel art, crisp pixels, limited palette. Distinct from an urban road junction. No fighters, no HUD, no readable text, no logos, no watermark, no copied compositions.

### Stage 3 — Tembung

> Use case: stylized-concept. Asset type: original 2D fighting game stage background, stage 3 of 5. Jalan Besar Tembung urban corridor, Deli Serdang/Medan edge, Indonesia: dense shophouses, sheltered bus stop, overhead wires, distant traffic, wet asphalt and puddles in a night rainstorm, bright amber and cyan reflections. Wide horizontal 16:9 side-view fighting arena, clear unoccupied lower 30% fighting plane, three layered depth, handcrafted 16-bit-inspired pixel art with crisp pixel clusters and limited palette. No fighters, no HUD, no readable signs, no logos, no watermark, no copied compositions.

### Stage 4 — Pajak Gambir

> Use case: stylized-concept. Asset type: original 2D fighting game stage background, stage 4 of 5. Pajak Gambir traditional market in Tembung, Deli Serdang, Indonesia: fruit and vegetable stalls, canvas awnings, baskets, warm market lanterns, morning bustle suggested only by distant silhouettes; central fight lane stays empty. Wide horizontal 16:9 side-view arena, clear unoccupied lower 30% fighting plane, layered background, detailed handcrafted 16-bit-inspired pixel art, crisp clusters and limited palette, grounded local market atmosphere. No characters in arena, no HUD, no readable text, no logos, no watermark, no copied compositions.

### Stage 5 — Kualanamu

> Use case: stylized-concept. Asset type: original 2D fighting game stage background, stage 5 of 5. Fictionalized outdoor public forecourt near Kualanamu International Airport in Beringin, Deli Serdang, approached from Batang Kuis: sweeping terminal roof silhouette, palm-lined drop-off edge, distant parked airport train and aircraft tail, blue-hour sky and runway lights far away. Wide horizontal 16:9 side-view fighting arena, clear unoccupied lower 30% fighting plane, layered background, detailed handcrafted 16-bit-inspired pixel art, crisp clusters and limited palette. No fights in secured runway or terminal areas. No fighters, no HUD, no readable signs, no real logos, no watermark, no copied compositions.

### Ahmad (prompt konsep awal: Raka Bara)

> Use case: stylized-concept. Asset type: original playable fighter full-body character concept sprite for a 2D fighting game. Raka Bara, young adult Indonesian male motorcycle mechanic from Tembung, athletic compact silhouette, short dark hair, rust-red work jacket with rolled sleeves, dark trousers, simple boots, fingerless gloves, small flame motif as an original design detail. Fire element; warm ember orange effects kept separate around one fist. Standing combat-ready three-quarter side view facing right, whole body including feet visible, centered, generous padding, single character. Hand-crafted 16-bit inspired pixel art, crisp square pixel clusters, limited palette, strong readable silhouette, consistent 3/4 side-view game sprite proportions. Genuine transparent background. No text, no logos, no weapons, no other characters, no HUD, no watermark, no copied design from reference.

### Dinda (prompt konsep awal: Nala Ombak)

> Use case: stylized-concept. Asset type: original playable fighter full-body character concept sprite for a 2D fighting game. Nala Ombak, young adult Indonesian woman courier from Lau Dendang, agile lean silhouette, teal rain jacket, dark navy tapered pants, practical shoes, hair in a secure high bun, blue finger wraps. Water element; small separate water ribbon curling around her forearm. Standing combat-ready three-quarter side view facing right, whole body including feet visible, centered, generous padding, single character. Hand-crafted 16-bit inspired pixel art, crisp square pixel clusters, limited palette, strong readable silhouette, consistent 3/4 side-view game sprite proportions. Genuine transparent background. No text, no logos, no weapons, no other characters, no HUD, no watermark, no copied design from reference.

### Anggi (prompt konsep awal Bima Tanah)

> Use case: stylized-concept. Asset type: original playable fighter full-body character concept sprite for a 2D fighting game. Bima Tanah, Indonesian adult male market porter from Pajak Gambir, broad sturdy silhouette, olive sleeveless outer vest over cream shirt, loose dark brown work pants, sturdy sandals or boots, cloth wrist wraps. Earth element; a few small separate ochre stone chips hovering near grounded fist. Standing combat-ready three-quarter side view facing right, whole body including feet visible, centered, generous padding, single character. Hand-crafted 16-bit inspired pixel art, crisp square pixel clusters, limited palette, strong readable silhouette, consistent 3/4 side-view game sprite proportions. Genuine transparent background. No text, no logos, no weapons, no other characters, no HUD, no watermark, no copied design from reference.

### Yoga (prompt konsep awal: Sari Kilat, diganti aset baru)

> Use case: stylized-concept. Asset type: original playable fighter full-body character concept sprite for a 2D fighting game. Sari Kilat, Indonesian adult woman electrical technician from Batang Kuis, quick precise silhouette, mustard-yellow cropped utility jacket over dark indigo shirt, navy work trousers, practical boots, short dark hair, electric-blue wrist band. Lightning element; subtle separated electric sparks around one hand. Standing combat-ready three-quarter side view facing right, whole body including feet visible, centered, generous padding, single character. Hand-crafted 16-bit inspired pixel art, crisp square pixel clusters, limited palette, strong readable silhouette, consistent 3/4 side-view game sprite proportions. Genuine transparent background. No text, no logos, no weapons, no other characters, no HUD, no watermark, no copied design from reference.

## Catatan produksi

Runtime memakai pose kunci dan transisi gerak; inbetween frame manual untuk animasi penuh dan layer parallax latar masih menjadi tahap polish. Rincian produk saat ini ada di [PRD](../docs/PRD.md).
