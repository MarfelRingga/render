import React, { createContext, useContext } from 'react';
import { loadFont as loadJetBrainsMono } from '@remotion/google-fonts/JetBrainsMono';
import { loadFont as loadSpaceGrotesk } from '@remotion/google-fonts/SpaceGrotesk';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';

const spaceGrotesk = loadSpaceGrotesk('normal', {
  weights: ['500', '700'],
  subsets: ['latin'],
});

const jetBrainsMono = loadJetBrainsMono('normal', {
  weights: ['500', '700'],
  subsets: ['latin'],
});

export const theme = {
  bg: '#080B10',
  bgMid: '#0D131B',
  bgGlow: '#131D29',
  surface: '#283342',
  surfaceLight: '#46566B',
  field: '#3DA5FF',
  current: '#FFB020',
  data: '#5CE0B8',
  danger: '#FF5A4D',
  text: '#F2F5F8',
  textMuted: '#8A97A6',
} as const;

export const fonts = {
  sans: spaceGrotesk.fontFamily,
  mono: jetBrainsMono.fontFamily,
} as const;

export const type = {
  title: 96,
  label: 48,
  subtitle: 52,
} as const;

export const safe = {
  top: 140,
  bottom: 220,
  side: 90,
} as const;

export interface SceneMeta {
  readonly id: number;
  readonly text: string;
  readonly subtitle: readonly string[];
  readonly seconds: number;
  readonly speechFrames: number;
  readonly startFrame: number;
  readonly frames: number;
  readonly audioFile: string;
}

export interface TimingInfo {
  readonly fps: number;
  readonly totalFrames: number;
  readonly scenes: readonly SceneMeta[];
}

export interface SceneState extends SceneMeta {
  readonly local: number;
  readonly progress: number;
  readonly speech: number;
  readonly active: boolean;
}

// Timing tidak ditulis di sini. Dibuat otomatis oleh scripts/prepare.mjs
// dari episode.json dan durasi file audio, lalu dikirim lewat prop `timing`.
const TimingContext = createContext<TimingInfo | null>(null);

export const useTiming = (): TimingInfo => {
  const timing = useContext(TimingContext);
  if (!timing) {
    throw new Error('useTiming harus dipakai di dalam <EpisodeShell timing={...}>');
  }
  return timing;
};

export const useScene = (index: number): SceneState => {
  const timing = useTiming();
  const globalFrame = useCurrentFrame();
  const meta = timing.scenes[index] ?? timing.scenes[timing.scenes.length - 1];
  const rawLocal = globalFrame - meta.startFrame;
  const active = rawLocal >= 0 && rawLocal < meta.frames;
  const local = Math.max(0, Math.min(meta.frames - 1, rawLocal));
  const progress = Math.max(0, Math.min(1, local / Math.max(1, meta.frames - 1)));
  const speech = Math.max(0, Math.min(1, local / Math.max(1, meta.speechFrames - 1)));

  return {
    ...meta,
    local,
    progress,
    speech,
    active,
  };
};

const ShellSubtitle: React.FC<{ scene: SceneMeta }> = ({ scene }) => {
  const globalFrame = useCurrentFrame();
  const local = globalFrame - scene.startFrame;
  if (local < 0 || local >= scene.speechFrames) {
    return null;
  }

  const charCounts = scene.subtitle.map((p) => p.replace(/\s+/g, '').length);
  const totalChars = charCounts.reduce((a, b) => a + b, 0);

  let cursor = 0;
  let activePhrase: { text: string; start: number; end: number } | null = null;
  for (let i = 0; i < scene.subtitle.length; i++) {
    const isLast = i === scene.subtitle.length - 1;
    const span = isLast
      ? scene.speechFrames - cursor
      : Math.round((charCounts[i] / totalChars) * scene.speechFrames);
    const start = cursor;
    const end = cursor + span;
    cursor = end;
    if (local >= start && local < end) {
      activePhrase = { text: scene.subtitle[i], start, end };
      break;
    }
  }

  if (!activePhrase) return null;

  const fadeIn = interpolate(local, [activePhrase.start, activePhrase.start + 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const fadeOut = interpolate(local, [activePhrase.end - 4, activePhrase.end], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });
  const opacity = Math.min(fadeIn, fadeOut);
  const translateY = interpolate(fadeIn, [0, 1], [8, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: Math.round(1920 * 0.23),
        left: safe.side,
        right: safe.side,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        opacity,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(8, 11, 16, 0.88)',
          border: '1px solid rgba(138, 151, 166, 0.24)',
          borderRadius: 6,
          padding: '16px 28px',
          fontFamily: fonts.sans,
          fontSize: type.subtitle,
          fontWeight: 500,
          lineHeight: 1.24,
          color: theme.text,
          textAlign: 'center',
          whiteSpace: 'pre-line',
        }}
      >
        {activePhrase.text}
      </div>
    </div>
  );
};

export const EpisodeShell: React.FC<{ timing: TimingInfo; children: React.ReactNode }> = ({
  timing,
  children,
}) => {
  return (
    <TimingContext.Provider value={timing}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 42%, ${theme.bgGlow} 0%, ${theme.bgMid} 54%, ${theme.bg} 100%)`,
        }}
      >
        {children}

        {timing.scenes.map((scene) => (
          <Sequence key={scene.id} from={scene.startFrame} durationInFrames={scene.frames}>
            <Audio src={staticFile(scene.audioFile)} />
            <ShellSubtitle scene={scene} />
          </Sequence>
        ))}
      </AbsoluteFill>
    </TimingContext.Provider>
  );
};
