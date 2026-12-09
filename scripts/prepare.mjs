// Menyiapkan episode sebelum render atau preview.
//   node scripts/prepare.mjs            -> proses semua episode, yang belum lengkap dilewati
//   node scripts/prepare.mjs <slug>     -> episode <slug> WAJIB lengkap, kalau tidak, gagal
//
// Untuk tiap folder di src/episodes/<slug>/ (butuh Episode.tsx + episode.json + audio):
//   - membaca durasi audio dengan ffprobe
//   - menulis src/episodes/<slug>/timing.json
// Lalu menulis src/episodes/registry.ts (daftar episode siap render untuk Root.tsx dan App.tsx).
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const FPS = 30;
const END_PAUSE_SEC = 0.3;
const EPISODES_DIR = 'src/episodes';
const AUDIO_EXT = ['wav', 'mp3', 'm4a', 'ogg'];
const required = process.argv[2];
if (required !== undefined && !/^[a-z0-9-]+$/.test(required)) {
  console.error('GAGAL   Nama episode hanya boleh huruf kecil, angka, dan tanda hubung');
  process.exit(1);
}

const probeSeconds = (file) => {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file],
    {encoding: 'utf8'},
  ).trim();
  const seconds = parseFloat(out);
  if (!Number.isFinite(seconds) || seconds <= 0) throw new Error(`Durasi audio tidak terbaca: ${file}`);
  return Math.round(seconds * 100) / 100;
};

// Dipakai bila "subtitle" tidak diisi di episode.json: pecah teks menjadi frasa pendek.
const autoPhrases = (text) =>
  (text.match(/[^.,?!;:]+[.,?!;:]?/g) ?? [text]).map((p) => p.trim()).filter(Boolean);

const buildEpisode = (slug) => {
  const dir = path.join(EPISODES_DIR, slug);
  if (!existsSync(path.join(dir, 'Episode.tsx'))) throw new Error('Episode.tsx belum ada');
  if (!existsSync(path.join(dir, 'episode.json'))) throw new Error('episode.json belum ada');

  const meta = JSON.parse(readFileSync(path.join(dir, 'episode.json'), 'utf8'));
  if (!Array.isArray(meta.scenes) || meta.scenes.length === 0) {
    throw new Error('episode.json: "scenes" harus berisi minimal satu adegan');
  }

  // Folder audio relatif terhadap public/. Bawaan: episodes/<slug>/voice
  const audioDir = meta.audioDir ?? `episodes/${slug}/voice`;

  let startFrame = 0;
  const scenes = meta.scenes.map((scene, i) => {
    const n = i + 1;
    if (typeof scene.text !== 'string' || !scene.text.trim()) {
      throw new Error(`episode.json: adegan ${n} tidak punya "text"`);
    }
    const ext = AUDIO_EXT.find((e) => existsSync(path.join('public', audioDir, `scene${n}.${e}`)));
    if (!ext) throw new Error(`audio scene${n} tidak ditemukan di public/${audioDir}/`);

    const audioFile = `${audioDir}/scene${n}.${ext}`;
    const seconds = probeSeconds(path.join('public', audioFile));
    const speechFrames = Math.round(seconds * FPS);
    const frames = Math.round((seconds + END_PAUSE_SEC) * FPS);
    const subtitle = Array.isArray(scene.subtitle)
      ? scene.subtitle
      : typeof scene.subtitle === 'string'
        ? [scene.subtitle]
        : autoPhrases(scene.text);

    const item = {id: n, text: scene.text, subtitle, seconds, speechFrames, startFrame, frames, audioFile};
    startFrame += frames;
    return item;
  });

  const timing = {fps: FPS, totalFrames: startFrame, scenes};
  writeFileSync(path.join(dir, 'timing.json'), JSON.stringify(timing, null, 2) + '\n');
  return {meta, timing};
};

const slugs = readdirSync(EPISODES_DIR, {withFileTypes: true})
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const ready = [];
const metas = {};

for (const slug of slugs) {
  try {
    const {meta, timing} = buildEpisode(slug);
    ready.push(slug);
    metas[slug] = meta;
    console.log(`OK      ${slug}: ${timing.scenes.length} adegan, ${(timing.totalFrames / FPS).toFixed(1)} detik`);
  } catch (err) {
    if (slug === required) {
      console.error(`GAGAL   ${slug}: ${err.message}`);
      process.exit(1);
    }
    console.log(`LEWATI  ${slug}: ${err.message}`);
  }
}

if (required && !ready.includes(required)) {
  console.error(`GAGAL   Folder src/episodes/${required}/ tidak ditemukan`);
  process.exit(1);
}

const lines = [
  '// DIHASILKAN OTOMATIS oleh scripts/prepare.mjs. Jangan diedit manual.',
  "import type {ComponentType} from 'react';",
  "import type {TimingInfo} from '../lib/EpisodeShell';",
];
ready.forEach((slug, i) => {
  lines.push(`import Episode${i} from './${slug}/Episode';`);
  lines.push(`import timing${i} from './${slug}/timing.json';`);
});
lines.push(
  '',
  'export interface EpisodeEntry {',
  '  readonly id: string;',
  '  readonly title: string;',
  '  readonly Component: ComponentType;',
  '  readonly timing: TimingInfo;',
  '}',
  '',
  'export const episodes: readonly EpisodeEntry[] = [',
);
ready.forEach((slug, i) => {
  const title = JSON.stringify(metas[slug].title ?? slug);
  lines.push(`  {id: '${slug}', title: ${title}, Component: Episode${i}, timing: timing${i} as TimingInfo},`);
});
lines.push('];', '');
writeFileSync(path.join(EPISODES_DIR, 'registry.ts'), lines.join('\n'));

// Caption TikTok siap salin, ikut diunggah bersama video oleh workflow.
if (required) {
  const meta = metas[required];
  const caption = [meta.caption ?? '', (meta.hashtags ?? []).join(' ')].filter(Boolean).join('\n\n');
  if (caption) {
    mkdirSync('out', {recursive: true});
    writeFileSync(path.join('out', `${required}-caption.txt`), caption + '\n');
  }
}
