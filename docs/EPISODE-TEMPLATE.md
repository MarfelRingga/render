# Template episode baru

Satu repo untuk semua episode. Tiap episode = satu folder baru, tanpa project baru.
Ganti `<slug>` dengan nama folder: huruf kecil dan tanda hubung (contoh: `cara-kerja-nfc`).

## Peta file per episode

| Apa | Letak | Dibuat oleh |
|---|---|---|
| Teks narasi dan subtitle | `src/episodes/<slug>/episode.json` | Claude (chat), kamu salin |
| Audio narasi | `public/episodes/<slug>/voice/scene1.wav` ... `sceneN.wav` | Kamu (TTS), upload |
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

Buat audio per adegan di AI Studio (Gemini TTS). Saran supaya tidak kaku:
- Model `gemini-3.8-flash-tts`.
- Style: "Kamu lagi ngobrol dengan teman dan baru tahu hal keren tentang ini. Santai, spontan,
  menekan satu kata penting. Jangan seperti membaca naskah."
- Buat 2-3 take per adegan, pilih yang paling natural.

Upload: buka repo di GitHub > masuk ke folder `public/episodes/` > Add file > Create new file >
ketik `<slug>/voice/.gitkeep` > commit. Lalu masuk ke folder itu > Add file > Upload files > seret
semua audio. Nama wajib `scene1`, `scene2`, dst. (wav, mp3, m4a, atau ogg).

## Langkah 4. Kode video di AI Studio

Sekali saja: tempel `docs/ENGINE-PROMPT.md` ke System instructions.

Tiap episode, lampirkan file audio `scene1..N` berurutan dan file referensi gaya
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
