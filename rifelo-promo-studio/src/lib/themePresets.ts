export type ThemePreset = 'minimal' | 'glassmorphism' | 'brutalism' | 'phantom-deck';

export interface ThemeConfig {
  name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    cardBg: string;
    cardBorder: string;
    linkBg: string;
    linkBorder: string;
    inputBg: string;
    inputBorder: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
}

export const themePresets: Record<ThemePreset, ThemeConfig> = {
  minimal: {
    name: 'Minimal',
    colors: {
      primary: '#0f172a',
      secondary: '#f8fafc',
      accent: '#ffffff',
      background: '#f8fafc',
      text: '#0f172a',
      cardBg: '#ffffff',
      cardBorder: '#e2e8f0',
      linkBg: '#f8fafc',
      linkBorder: '#e2e8f0',
      inputBg: '#ffffff',
      inputBorder: '#e2e8f0',
    },
    fonts: {
      heading: 'var(--font-heading), system-ui, sans-serif',
      body: 'var(--font-body), system-ui, sans-serif',
    },
  },
  glassmorphism: {
    name: 'Glass',
    colors: {
      primary: '#090d16',
      secondary: 'rgba(255, 255, 255, 0.85)',
      accent: '#2563eb',
      background: 'linear-gradient(135deg, #eef2f6 0%, #f8fafc 50%, #e2e8f0 100%)',
      text: '#090d16',
      cardBg: 'rgba(255, 255, 255, 0.75)',
      cardBorder: 'rgba(255, 255, 255, 0.9)',
      linkBg: 'rgba(255, 255, 255, 0.82)',
      linkBorder: 'rgba(0, 0, 0, 0.08)',
      inputBg: 'rgba(255, 255, 255, 0.85)',
      inputBorder: 'rgba(0, 0, 0, 0.12)',
    },
    fonts: {
      heading: 'var(--font-heading), system-ui, sans-serif',
      body: 'var(--font-body), system-ui, sans-serif',
    },
  },
  brutalism: {
    name: 'Brutalism',
    colors: {
      primary: '#ffffff',
      secondary: '#1a1a1a',
      accent: '#000000',
      background: '#000000',
      text: '#ffffff',
      cardBg: 'rgba(255, 255, 255, 0.05)',
      cardBorder: 'rgba(255, 255, 255, 0.15)',
      linkBg: 'rgba(255, 255, 255, 0.08)',
      linkBorder: '#444444',
      inputBg: '#0f0f0f',
      inputBorder: '#333333',
    },
    fonts: {
      heading: 'var(--font-heading), system-ui, sans-serif',
      body: 'var(--font-body), system-ui, sans-serif',
    },
  },
  'phantom-deck': {
    name: 'Phantom Deck',
    colors: {
      primary: '#d4af37',
      secondary: '#1c1310',
      accent: '#120b08',
      background: 'linear-gradient(to bottom, #0b0807 0%, #150e0b 50%, #080605 100%)',
      text: '#f7eedb',
      cardBg: 'rgba(22, 15, 12, 0.9)',
      cardBorder: 'rgba(212, 175, 55, 0.28)',
      linkBg: 'rgba(35, 23, 18, 0.65)',
      linkBorder: 'rgba(212, 175, 55, 0.2)',
      inputBg: '#130c09',
      inputBorder: 'rgba(212, 175, 55, 0.3)',
    },
    fonts: {
      heading: 'var(--font-heading), system-ui, serif',
      body: 'var(--font-body), system-ui, sans-serif',
    },
  },
};

export function getTheme(preset: string): ThemeConfig {
  if (preset in themePresets) {
    return themePresets[preset as ThemePreset];
  }
  return themePresets.glassmorphism;
}
