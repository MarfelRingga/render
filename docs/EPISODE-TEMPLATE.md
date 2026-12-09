# Template episode baru

Satu repo untuk semua episode. Tiap episode = satu folder baru, tanpa project baru.
Ganti `<slug>` dengan nama folder: huruf kecil dan tanda hubung (contoh: `cara-kerja-nfc`).

## Peta file per episode

| Apa | Letak | Dibuat oleh |
|---|---|---|
| Teks narasi dan subtitle | `src/episodes/<slug>/episode.json` | Claude (chat), kamu salin |
| Audio narasi | `public/episodes/<slug>/voice/scene1.wav` ... `sceneN.wav` | Workflow "Buat audio" (Gemini TTS), atau upload manual |
| Kode visual 3D | `src/episodes/<slug>/Episode.tsx` + file pendukung | Hydrogen di AI Studio |
| Durasi, registry | `timing.json`, `registry.ts` | Otomatis oleh workflow |

Episode pertama (`cara-kerja-nfc`) memakai audio lama di `public/voice/`. Itu diatur oleh
`"audioDir": "voice"` pada `episode.json`-nya. Episode baru tidak perlu field itu.

## Langkah 1. Naskah (kirim ini ke Claude di chat)

```
Episode baru.
Topik: ...
Slug: ...
Gaya: santai, seperti ngobrol dengan teman, bukan seperti membaca buku. Kalimat pendek.
Durasi target: 35-45 detik, 6 adegan.
Minta keluaran:
1. Narasi per adegan (angka dan singkatan ditulis sesuai cara diucapkan)
2. Style TTS per adegan
3. Isi episode.json (subtitle berupa daftar frasa pendek, boleh ada "\n" untuk pindah baris)
4. Brief video untuk Hydrogen (format di Langkah 4)
```

## Langkah 2. episode.json

Buat file `src/episodes/<slug>/episode.json` (di GitHub: Add file > Create new file, ketik path-nya):

```json
{
  "title": "Judul episode",
  "scenes": [
    { "text": "Teks yang diucapkan, angka dan singkatan ditulis sesuai bunyi.",
      "subtitle": ["Frasa subtitle 1", "Frasa subtitle 2"] }
  ],
  "caption": "Caption TikTok",
  "hashtags": ["#sains", "#teknologi"]
}
```

Jumlah item `scenes` harus sama dengan jumlah file audio. `subtitle` boleh dihilangkan; teksnya
akan dipecah otomatis per tanda baca.

## Langkah 3. Audio

### Cara A (otomatis di repo, disarankan)

Sekali saja: buat API key di AI Studio, lalu simpan di repo: Settings > Secrets and variables >
Actions > New repository secret, nama `GEMINI_API_KEY`.

Tiap episode: tab **Actions** > **Buat audio** > **Run workflow** > isi `episode` = `<slug>`
(takes = 2). Workflow membuat narasi dari `episode.json` dengan Gemini TTS, lalu:
- Take 1 otomatis tersimpan di repo sebagai `scene1.wav` ... `sceneN.wav` (dipakai render).
- Semua take ada di **Artifacts** run itu (zip). Dengarkan, dan kalau ada take lain yang lebih
  natural, ganti file `sceneN.wav` di repo dengan take pilihanmu (Add file > Upload files).
- Adegan tertentu saja yang mau diulang? Isi kolom `scenes`, contoh `2,5`.

Suara dan gaya bicara diatur di blok `tts` pada `episode.json` (opsional):

```json
"tts": { "voice": "Kore", "style": "Santai, spontan, seperti ngobrol dengan teman." }
```

Satu adegan bisa punya `"style"` sendiri yang menimpa style global. Teks yang dibacakan harus
bersih: tanpa catatan dalam kurung, karena model membaca teks apa adanya.

### Cara B (manual di AI Studio)

Buat audio per adegan di AI Studio (Gemini TTS, model `gemini-3.8-flash-tts`), lalu upload:
buka repo di GitHub > folder `public/episodes/` > Add file > Create new file > ketik
`<slug>/voice/.gitkeep` > commit. Masuk ke folder itu > Add file > Upload files > seret semua audio.
Nama wajib `scene1`, `scene2`, dst. (wav, mp3, m4a, atau ogg).

## Langkah 4. Kode video di AI Studio

Sekali saja: tempel `docs/ENGINE-PROMPT.md` ke System instructions.

Tiap episode, lampirkan file audio `scene1..N` berurutan (unduh dari folder `voice` di repo atau
dari Artifacts workflow audio) dan file referensi gaya
(dari episode yang sudah disetujui; unduh dari GitHub):
- `src/lib/EpisodeShell.tsx`
- `src/episodes/cara-kerja-nfc/Episode.tsx`
- `src/episodes/cara-kerja-nfc/scenes.tsx`
- `src/episodes/cara-kerja-nfc/OverlayText.tsx`

Lalu kirim brief ini:

```
Slug: <slug>
Topik: ...

Adegan 1 | narasi: "..."
  Visual: ...
  Kamera: ...
Adegan 2 | narasi: "..."
  Visual: ...
  Kamera: ...
(lanjutkan sampai adegan terakhir)

Catatan akurasi:
- ...

Audio terlampir berurutan: scene1 sampai sceneN. File terlampir lainnya adalah referensi gaya.
```

Salin hasil kodenya ke `src/episodes/<slug>/` (di GitHub tekan titik `.` untuk membuka editor web,
atau Add file > Create new file satu per satu). Nama file mengikuti judul path di jawaban Hydrogen.

## Langkah 5. Render

GitHub > tab **Actions** > **Render episode** > **Run workflow**:
1. episode = `<slug>`, mode = `preview`. Tonton hasilnya, perbaiki kode bila perlu.
2. Kalau sudah oke, jalankan lagi dengan mode = `final`.
3. Buka run yang selesai > bagian **Artifacts** > unduh zip berisi video dan `<slug>-caption.txt`.

Kalau render gagal, buka run > klik step yang merah > salin log error ke Hydrogen
(bila error ada di kode visual) atau ke Claude (bila error di workflow atau skrip).

## Langkah 6. Upload TikTok

Unggah MP4 dan tempel caption dari `<slug>-caption.txt`. Aktifkan toggle **AI-generated content**
di More options (suara dan visual buatan AI yang tampak realistis wajib diberi label).
