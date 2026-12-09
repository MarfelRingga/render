import React from 'react';
import { episodes } from './episodes/registry';
import { EpisodeShell } from './lib/EpisodeShell';

// Satu komponen untuk semua episode: pilih episode lewat prop `slug`.
export const EpisodeRunner: React.FC<{ slug: string }> = ({ slug }) => {
  const entry = episodes.find((e) => e.id === slug);
  if (!entry) {
    throw new Error(
      `Episode "${slug}" tidak ada di registry. Jalankan: node scripts/prepare.mjs ${slug}`,
    );
  }
  const Episode = entry.Component;
  return (
    <EpisodeShell timing={entry.timing}>
      <Episode />
    </EpisodeShell>
  );
};
