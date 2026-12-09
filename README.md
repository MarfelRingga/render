# render

Pabrik video sains vertikal (1080x1920) untuk TikTok. Remotion + Three.js, dirender di GitHub Actions.

- Cara membuat episode baru: [`docs/EPISODE-TEMPLATE.md`](docs/EPISODE-TEMPLATE.md)
- Prompt untuk AI Studio (tempel sekali ke System instructions): [`docs/ENGINE-PROMPT.md`](docs/ENGINE-PROMPT.md)

## Struktur

```
src/lib/EpisodeShell.tsx          audio, subtitle, latar, tema (dipakai semua episode)
src/episodes/<slug>/              satu folder per episode
    Episode.tsx                   visual 3D
    episode.json                  narasi, subtitle, caption
    timing.json                   otomatis (durasi dari audio)
src/episodes/registry.ts          otomatis (daftar episode)
public/episodes/<slug>/voice/     audio scene1..N
scripts/tts.mjs                   membuat audio narasi (Gemini TTS) dari episode.json
scripts/prepare.mjs               membuat timing.json dan registry.ts
.github/workflows/audio.yml       buat audio di cloud (Run workflow)
.github/workflows/render.yml      render video di cloud (Run workflow)
```

## Alur produksi

1. `episode.json` (narasi, subtitle, caption) dibuat di repo.
2. Actions > **Buat audio** (butuh secret `GEMINI_API_KEY`).
3. Kode visual `Episode.tsx` dibuat di AI Studio (Hydrogen) dengan `docs/ENGINE-PROMPT.md`, lalu ditempel ke repo.
4. Actions > **Render episode** > unduh video dan caption.

## Perintah lokal (opsional, laptop tidak wajib)

```
npm ci
GEMINI_API_KEY=... node scripts/tts.mjs <slug>   # buat audio (opsional, bisa lewat Actions)
node scripts/prepare.mjs          # butuh ffprobe (ffmpeg)
npm run dev                       # pratinjau di browser
npm run lint                      # cek tipe
```

Jangan menambah dependensi lewat bun saja: workflow memakai `npm ci`, jadi `package-lock.json`
harus ikut diperbarui (`npm install <paket>`).
