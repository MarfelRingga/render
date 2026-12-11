import type { ThemePreset } from '../lib/themePresets';

export interface DemoLink {
  id: string;
  title: string;
  url: string;
}

export interface DemoProfileData {
  token: string;
  username: string;
  fullName: string;
  company: string;
  jobTitle: string;
  bio: string;
  email: string;
  phone: string;
  profileMode: 'casual' | 'professional' | 'creative';
  themePreset: ThemePreset;
  customTheme: {
    accent: { name: string; value: string };
    fontFamily: string;
    borderRadius: 'sharp' | 'rounded' | 'pill';
    colors: { background?: string };
  };
  links: DemoLink[];
  messagePlaceholderName: string;
  messagePlaceholderContent: string;
  promoMessageName: string;
  promoMessageBody: string;
}

export const DEMO_PROMO_PROFILE: DemoProfileData = {
  token: 'token',
  username: 'user',
  fullName: 'Marfel RP',
  company: 'Rifelo',
  jobTitle: 'Founder',
  bio: 'Trust yourself',
  email: 'hello@rifelo.id',
  phone: '6280000000000',
  profileMode: 'professional',
  themePreset: 'glassmorphism',
  customTheme: {
    accent: {
      name: 'Emerald Forest',
      value: '#059669',
    },
    fontFamily: 'var(--font-heading), system-ui, serif',
    borderRadius: 'rounded',
    colors: { background: '' },
  },
  links: [
    {
      id: 'ig-1',
      title: 'Instagram',
      url: 'https://instagram.com/rifelo.id',
    },
    {
      id: 'web-1',
      title: 'Website',
      url: 'https://rifelo.id',
    },
  ],
  messagePlaceholderName: 'Name / Company',
  messagePlaceholderContent: 'Tell me about your project or idea...',
  promoMessageName: 'Alex Studio',
  promoMessageBody: 'Tap sekali langsung kebuka! Let\'s collaborate on our next drop.',
};
