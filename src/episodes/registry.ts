// DIHASILKAN OTOMATIS oleh scripts/prepare.mjs. Jangan diedit manual.
import type {ComponentType} from 'react';
import type {TimingInfo} from '../lib/EpisodeShell';
import Episode0 from './cara-kerja-nfc/Episode';
import timing0 from './cara-kerja-nfc/timing.json';

export interface EpisodeEntry {
  readonly id: string;
  readonly title: string;
  readonly Component: ComponentType;
  readonly timing: TimingInfo;
}

export const episodes: readonly EpisodeEntry[] = [
  {id: 'cara-kerja-nfc', title: "Cara Kerja NFC", Component: Episode0, timing: timing0 as TimingInfo},
];
