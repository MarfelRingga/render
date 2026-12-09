// Membuat audio narasi dengan Gemini TTS dari episode.json.
//   GEMINI_API_KEY=... node scripts/tts.mjs <slug> [--scenes 1,3] [--takes 2] [--dry-run]
//
// - Membaca src/episodes/<slug>/episode.json (teks tiap adegan + blok "tts").
// - Tiap adegan dibuat sebanyak --takes kali (bawaan 2). Semua take disimpan di
//   out/audio/<slug>/scene<N>-take<K>.wav supaya bisa didengarkan dan dipilih.
// - Take 1 otomatis dipakai sebagai public/<audioDir>/scene<N>.wav (file yang dibaca render).
//   Ingin take lain? Ganti file scene<N>.wav dengan take pilihanmu (upload manual).
// - Tanpa dependensi: hanya Node 22 (fetch bawaan).
//
// Blok "tts" di episode.json (semua opsional):
//   "tts": { "model": "gemini-3.8-flash-tts", "voice": "Kore", "style": "..." }
// Tiap adegan boleh punya "style" sendiri yang menimpa style global.
import {copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const API_BASE = process.env.GEMINI_API_BASE ?? 'https://generativelanguage.googleapis.com';
const DEFAULT_MODEL = 'gemini-3.8-flash-tts';
const DEFAULT_VOICE = 'Kore';
const DEFAULT_STYLE =
  'Kamu lagi ngobrol dengan teman dan baru saja tahu hal keren tentang ini. Santai, spontan, ' +
  'menekan satu kata penting di tiap kalimat, tempo sedang. Jangan terdengar seperti membaca naskah.';
const PAUSE_BETWEEN_CALLS_MS = 1500;
const MAX_ATTEMPTS = 5;

const fail = (message) => {
  console.error(`GAGAL  ${message}`);
  process.exit(1);
};

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--'));
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? undefined : (args[i + 1] ?? '');
};
const dryRun = args.includes('--dry-run');

if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
  fail('Pemakaian: node scripts/tts.mjs <slug> [--scenes 1,3] [--takes 2] [--dry-run]');
}

const metaFile = path.join('src/episodes', slug, 'episode.json');
if (!existsSync(metaFile)) fail(`${metaFile} tidak ditemukan`);
const meta = JSON.parse(readFileSync(metaFile, 'utf8'));
if (!Array.isArray(meta.scenes) || meta.scenes.length === 0) fail('episode.json: "scenes" kosong');

const takes = Number.parseInt(flag('takes') ?? '2', 10);
if (!Number.isInteger(takes) || takes < 1 || takes > 5) fail('--takes harus angka 1 sampai 5');

const selected = flag('scenes')
  ? [...new Set(flag('scenes').split(',').map((s) => Number.parseInt(s.trim(), 10)))]
  : meta.scenes.map((_, i) => i + 1);
for (const n of selected) {
  if (!Number.isInteger(n) || n < 1 || n > meta.scenes.length) {
    fail(`--scenes: adegan "${n}" tidak ada (episode punya ${meta.scenes.length} adegan)`);
  }
}

const apiKey = process.env.GEMINI_API_KEY;
if (!dryRun && !apiKey) {
  fail('GEMINI_API_KEY belum diatur. Di GitHub: Settings > Secrets and variables > Actions > New repository secret.');
}

const tts = meta.tts ?? {};
const model = tts.model ?? DEFAULT_MODEL;
const voice = tts.voice ?? DEFAULT_VOICE;
const globalStyle = tts.style ?? DEFAULT_STYLE;

const audioDir = path.join('public', meta.audioDir ?? `episodes/${slug}/voice`);
const takesDir = path.join('out', 'audio', slug);

const buildBody = (text, style) => ({
  model,
  input: [
    {
      type: 'user_input',
      content: [{type: 'text', text, annotations: [{type: 'speech_metadata', style}]}],
    },
  ],
  response_format: {type: 'audio'},
  generation_config: {speech_config: [{voice}]},
});

// Ambil audio base64 terakhir dari jawaban (struktur sesuai dokumentasi Interactions API).
const extractAudio = (json) => {
  const parts = (json.steps ?? [])
    .filter((s) => s.type === 'model_output')
    .flatMap((s) => s.content ?? [])
    .filter((c) => c.type === 'audio' && c.data);
  const last = parts[parts.length - 1];
  return last ? Buffer.from(last.data, 'base64') : null;
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const generate = async (text, style) => {
  let lastError = '';
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let res;
    try {
      res = await fetch(`${API_BASE}/v1beta/interactions`, {
        method: 'POST',
        headers: {'x-goog-api-key': apiKey, 'Content-Type': 'application/json'},
        body: JSON.stringify(buildBody(text, style)),
        signal: AbortSignal.timeout(120_000),
      });
    } catch (err) {
      lastError = `jaringan: ${err.message}`;
      await sleep(2000 * attempt);
      continue;
    }

    if (res.ok) {
      const audio = extractAudio(await res.json());
      if (!audio) throw new Error('Jawaban API tidak berisi audio');
      if (audio.subarray(0, 4).toString('ascii') !== 'RIFF') {
        throw new Error('Audio bukan WAV (header RIFF tidak ditemukan)');
      }
      return audio;
    }

    const body = (await res.text()).slice(0, 600);
    lastError = `HTTP ${res.status}: ${body}`;
    // Hanya batas kuota (429) dan gangguan server (5xx) yang layak diulang.
    if (res.status !== 429 && res.status < 500) break;
    await sleep(3000 * 2 ** (attempt - 1));
  }
  throw new Error(lastError);
};

mkdirSync(audioDir, {recursive: true});
mkdirSync(takesDir, {recursive: true});

console.log(`Episode ${slug}: model ${model}, suara ${voice}, ${takes} take, adegan ${selected.join(', ')}`);

let failures = 0;
for (const n of selected) {
  const scene = meta.scenes[n - 1];
  if (typeof scene.text !== 'string' || !scene.text.trim()) fail(`adegan ${n} tidak punya "text"`);
  if (/[([]/.test(scene.text)) {
    console.warn(`PERINGATAN adegan ${n}: ada tanda ( atau [ di teks. Model membaca teks apa adanya, arahan akan ikut terucap.`);
  }
  const style = scene.style ?? globalStyle;

  if (dryRun) {
    console.log(`\n# adegan ${n}\n${JSON.stringify(buildBody(scene.text, style), null, 2)}`);
    continue;
  }

  for (let k = 1; k <= takes; k++) {
    try {
      const wav = await generate(scene.text, style);
      const takeFile = path.join(takesDir, `scene${n}-take${k}.wav`);
      writeFileSync(takeFile, wav);
      if (k === 1) copyFileSync(takeFile, path.join(audioDir, `scene${n}.wav`));
      console.log(`OK     adegan ${n} take ${k}: ${(wav.length / 1024).toFixed(0)} KB`);
    } catch (err) {
      failures++;
      console.error(`GAGAL  adegan ${n} take ${k}: ${err.message}`);
    }
    await sleep(PAUSE_BETWEEN_CALLS_MS);
  }
}

if (failures > 0) fail(`${failures} take gagal dibuat. Jalankan ulang dengan --scenes untuk adegan yang gagal saja.`);
