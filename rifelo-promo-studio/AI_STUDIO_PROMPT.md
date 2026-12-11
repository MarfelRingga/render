# Prompt Pengenalan Dasar untuk Project Baru di AI Studio

Salin dan tempel prompt di bawah ini sebagai pesan pertama saat Anda membuka project baru di AI Studio setelah mengunggah/mengimpor isi zip `rifelo-promo-studio`:

---

Saya sedang membangun **Rifelo Promo Video Studio** di project terpisah ini menggunakan starter codebase yang sudah saya sertakan (`HeroPhoneMockup.tsx`, `PublicProfileScreen.tsx`, `demoProfile.ts`, `App.tsx`).

### 1. Tentang Rifelo & Alur Sistem Aslinya
Rifelo adalah produk **NFC wristband + dynamic digital profile** (`rifelo.id`). Saat orang menempelkan gelang NFC ke smartphone (tanpa install aplikasi), alurnya adalah:
1. Smartphone membuka URL slug statis `rifelo.id/t/[token]` (contoh: `rifelo.id/t/token`).
2. Server me-resolve token secara instan dan me-redirect ke halaman profil dinamis publik `rifelo.id/u/[username]` (contoh: `rifelo.id/u/user`).
3. Pengunjung bisa melihat profil (nama, role, bio, link sosial seperti Instagram, WhatsApp, Website) dan mengisi form **"Leave a Message"** di bagian bawah untuk mengirim pesan anonim/langsung ke pemilik gelang, lalu menekan tombol platform seperti **Instagram** (`instagram.com/rifelo.id`).

### 2. Spesifikasi Mockup & Aturan Visual (Wajib Dipertahankan 1:1)
- **Mockup Handphone**: Gunakan komponen `HeroPhoneMockup` persis seperti di Hero homepage Rifelo (`416x872` chassis, `390x844` OLED screen, `border-[#2f3540]`, efek 3D perspective angle `[transform:perspective(920px)_rotateY(22deg)_rotateX(2deg)_rotateZ(-1deg)]` beserta bayangan bezel berlapisnya, tombol fisik samping, status bar `9:41` + `5G`, browser bar dengan ikon gembok & URL dinamis, serta ripple NFC warna Emas Rifelo `#D4AF37`).
- **Tampilan Profil**: Gunakan `PublicProfileScreen` dengan tema **Glassmorphism** aksen Emerald (`#059669`), font **Plus Jakarta Sans** (heading) & **Inter** (body). Jangan ubah gaya menjadi neon/cyberpunk/gradient ungu-biru.
- **Palet Brand Rifelo**: Sand `#F4F3EE`, Ink `#0c0e0b`, Obsidian `#050505`, Cream `#EAE6CB`, Rifelo Gold `#d4af37`.

### 3. Alur Animasi Video Promosi Instagram yang Harus Dikerjakan
Timeline animasi deterministik (mudah di-scrub per-millisecond agar sinkron saat render video):
1. **Wake & NFC Tap**: Layar gelap OLED -> muncul ripple NFC `#D4AF37` -> browser terbuka di `rifelo.id/t/token` dengan animasi progress bar loading.
2. **Redirect ke Dynamic Profile**: Address bar berubah ke `rifelo.id/u/user` dan halaman profil tampil halus.
3. **Scroll ke Bawah & Isi Message Box**: Layar HP scroll mulus ke kotak `"Leave a Message"` -> kursor mengetik nama pengirim dan isi pesan secara natural -> menekan tombol `"Send Message"` -> muncul konfirmasi `"Message Sent!"`.
4. **Scroll ke Atas & Tekan Instagram**: Layar HP scroll mulus kembali ke atas -> kursor menekan card **Instagram** -> efek tekan & transisi ke tampilan `@rifelo.id` di Instagram.

### 4. Tujuan Akhir & Tugas Anda di Project Ini
Tujuan akhir project ini adalah **merender video resolusi tinggi (1080x1920 untuk Instagram Reels/Story 9:16 atau 1080x1350 untuk Feed 4:5)** pada 60fps.
Tugas yang akan kita kerjakan bertahap di project ini:
- Menambahkan fitur export video MP4/WebM langsung dari stage (misalnya render frame-by-frame deterministik dengan `html-to-image`/Canvas/`mediabunny` atau export script headless browser/FFmpeg) agar hasil video benar-benar mulus 60fps tanpa drop frame.
- Menyesuaikan copywriting promosi, overlay teks singkat di kanvas video, transisi kamera (zoom/pan 3D ringan), dan durasi pacing agar menarik untuk postingan Instagram.

Konfirmasi bahwa Anda sudah membaca struktur project ini dan siap membantu tahap pertama (render export & penyesuaian visual stage).
