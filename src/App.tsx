import { useState } from 'react';
import { Player } from '@remotion/player';
import { EpisodeRunner } from './EpisodeRunner';
import { episodes } from './episodes/registry';
import { theme } from './lib/EpisodeShell';

// Pratinjau di browser (npm run dev). Render final tetap lewat GitHub Actions.
export default function App() {
  const [slug, setSlug] = useState(episodes[0]?.id ?? '');
  const entry = episodes.find((e) => e.id === slug);

  if (!entry) {
    return (
      <div style={{ color: theme.text, padding: 24, fontFamily: 'sans-serif' }}>
        Belum ada episode siap. Jalankan: node scripts/prepare.mjs
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        backgroundColor: theme.bg,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: 16,
        boxSizing: 'border-box',
      }}
    >
      {episodes.length > 1 && (
        <select value={slug} onChange={(e) => setSlug(e.target.value)}>
          {episodes.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title}
            </option>
          ))}
        </select>
      )}
      <div
        style={{
          height: `calc(100vh - ${episodes.length > 1 ? 80 : 32}px)`,
          aspectRatio: '1080 / 1920',
          maxWidth: '100%',
          borderRadius: 12,
          overflow: 'hidden',
          border: '1px solid rgba(138, 151, 166, 0.24)',
          backgroundColor: theme.bg,
        }}
      >
        <Player
          key={entry.id}
          component={EpisodeRunner}
          inputProps={{ slug: entry.id }}
          durationInFrames={entry.timing.totalFrames}
          fps={entry.timing.fps}
          compositionWidth={1080}
          compositionHeight={1920}
          style={{ width: '100%', height: '100%' }}
          controls
          acknowledgeRemotionLicense
        />
      </div>
    </div>
  );
}
