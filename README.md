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
scripts/prepare.mjs               membuat timing.json dan registry.ts
.github/workflows/render.yml      render di cloud (Run workflow)
```

## Perintah lokal (opsional, laptop tidak wajib)

```
npm ci
node scripts/prepare.mjs          # butuh ffprobe (ffmpeg)
npm run dev                       # pratinjau di browser
npm run lint                      # cek tipe
```

Jangan menambah dependensi lewat bun saja: workflow memakai `npm ci`, jadi `package-lock.json`
harus ikut diperbarui (`npm install <paket>`).
