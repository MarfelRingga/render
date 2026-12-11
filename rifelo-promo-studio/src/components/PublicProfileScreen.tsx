import React from 'react';
import {
  Briefcase,
  CheckCircle2,
  Link as LinkIcon,
  Mail,
  MessageCircle,
  Send,
} from 'lucide-react';
import { getTheme } from '../lib/themePresets';
import { getPlatformInfo } from '../lib/platforms';
import type { DemoProfileData } from '../data/demoProfile';
import { cn } from '../lib/utils';

export interface PromoInteractionState {
  typedName: string;
  typedMessage: string;
  activeField: 'none' | 'name' | 'message' | 'send' | 'instagram';
  messageSent: boolean;
  instagramPressed: boolean;
}

interface PublicProfileScreenProps {
  profile: DemoProfileData;
  interaction: PromoInteractionState;
  messageBoxRef?: React.RefObject<HTMLDivElement | null>;
  instagramCardRef?: React.RefObject<HTMLDivElement | null>;
}

function getLinkContrast(bgColor?: string) {
  if (!bgColor || bgColor === '#ffffff' || bgColor === '#f8fafc' || bgColor === 'transparent') {
    return {
      isAccent: false,
      textColor: '#0f172a',
      subtextColor: 'rgba(15, 23, 42, 0.6)',
      iconBg: 'rgba(0, 0, 0, 0.05)',
      iconColor: 'inherit',
    };
  }
  let hex = bgColor.replace('#', '').trim();
  if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('');
  if (hex.length === 6) {
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    const isLight = yiq >= 145;
    return {
      isAccent: true,
      textColor: isLight ? '#0a0a0a' : '#ffffff',
      subtextColor: isLight ? 'rgba(10, 10, 10, 0.7)' : 'rgba(255, 255, 255, 0.75)',
      iconBg: isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.16)',
      iconColor: isLight ? '#0a0a0a' : '#ffffff',
    };
  }
  return {
    isAccent: false,
    textColor: '#0f172a',
    subtextColor: 'rgba(15, 23, 42, 0.6)',
    iconBg: 'rgba(0, 0, 0, 0.05)',
    iconColor: 'inherit',
  };
}

/**
 * 1:1 port of Rifelo's Glass / Minimal / PhantomDeck PublicProfileView + MessageForm
 * driven deterministically by timeline state for promotional video rendering.
 */
export function PublicProfileScreen({
  profile,
  interaction,
  messageBoxRef,
  instagramCardRef,
}: PublicProfileScreenProps) {
  const theme = getTheme(profile.themePreset);
  const isGlassTheme = profile.themePreset === 'glassmorphism';
  const accentVal = profile.customTheme?.accent?.value;

  const appliedColors = {
    ...theme.colors,
    ...(accentVal && (profile.themePreset === 'minimal' || isGlassTheme)
      ? {
          primary: accentVal,
          accent: accentVal,
          linkBg: accentVal,
          linkBorder: accentVal,
        }
      : {}),
  };

  const linkRadius =
    profile.customTheme.borderRadius === 'sharp'
      ? '0px'
      : profile.customTheme.borderRadius === 'pill'
        ? '9999px'
        : '12px';

  const containerRadius =
    profile.customTheme.borderRadius === 'sharp'
      ? '0px'
      : profile.customTheme.borderRadius === 'pill'
        ? '32px'
        : '24px';

  const linkContrast = getLinkContrast(appliedColors.linkBg);
  const effectiveLinkBg = isGlassTheme
    ? accentVal
      ? `color-mix(in srgb, ${accentVal} 14%, rgba(255, 255, 255, 0.88))`
      : 'rgba(255, 255, 255, 0.86)'
    : appliedColors.linkBg;
  const effectiveLinkBorder = isGlassTheme
    ? accentVal
      ? `${accentVal}60`
      : 'rgba(0, 0, 0, 0.1)'
    : appliedColors.linkBorder;
  const effectiveLinkShadow = isGlassTheme
    ? '0 4px 16px -2px rgba(0, 0, 0, 0.05), inset 0 1px 0 0 rgba(255, 255, 255, 0.95), 0 0 0 1px rgba(0, 0, 0, 0.03)'
    : undefined;
  const effectiveIconBg = isGlassTheme ? 'rgba(255, 255, 255, 0.96)' : linkContrast.iconBg;
  const effectiveIconBorder = isGlassTheme ? '1px solid rgba(0, 0, 0, 0.09)' : undefined;
  const effectiveTextColor = isGlassTheme ? '#090d16' : linkContrast.textColor;
  const effectiveSubtextColor = isGlassTheme ? '#334155' : linkContrast.subtextColor;

  return (
    <div
      className="px-4 flex flex-col items-center justify-start relative min-h-full py-4"
      style={{
        background: isGlassTheme ? 'transparent' : appliedColors.background,
        color: appliedColors.text,
        fontFamily: theme.fonts.body,
      }}
    >
      {isGlassTheme && (
        <div
          className="pointer-events-none overflow-hidden select-none z-0 absolute inset-0"
          aria-hidden="true"
          style={{ background: appliedColors.background }}
        >
          <div
            className="absolute -top-16 -left-20 w-80 h-80 rounded-full blur-3xl opacity-60 animate-glass-orb-1"
            style={{
              background: accentVal
                ? `radial-gradient(circle, ${accentVal}45 0%, ${accentVal}00 70%)`
                : 'radial-gradient(circle, rgba(56, 189, 248, 0.45) 0%, rgba(56, 189, 248, 0) 70%)',
            }}
          />
          <div
            className="absolute top-1/4 -right-16 w-88 h-88 rounded-full blur-3xl opacity-50 animate-glass-orb-2"
            style={{
              background: 'radial-gradient(circle, rgba(99, 102, 241, 0.35) 0%, rgba(99, 102, 241, 0) 70%)',
            }}
          />
          <div
            className="absolute top-2/3 -left-12 w-72 h-72 rounded-full blur-3xl opacity-45 animate-glass-orb-3"
            style={{
              background: accentVal
                ? `radial-gradient(circle, ${accentVal}35 0%, ${accentVal}00 70%)`
                : 'radial-gradient(circle, rgba(244, 114, 182, 0.35) 0%, rgba(244, 114, 182, 0) 70%)',
            }}
          />
        </div>
      )}

      <div
        className={cn(
          'relative z-10 w-full mx-auto p-6 space-y-6 transition-all duration-300',
          isGlassTheme ? 'backdrop-blur-xl' : 'backdrop-blur-sm shadow-[0_8px_30px_rgb(0,0,0,0.04)]'
        )}
        style={{
          background: isGlassTheme ? 'rgba(255, 255, 255, 0.72)' : appliedColors.cardBg,
          borderRadius: containerRadius,
          border: isGlassTheme ? '1px solid rgba(255, 255, 255, 0.9)' : `1px solid ${appliedColors.cardBorder}`,
          boxShadow: isGlassTheme
            ? '0 20px 50px -10px rgba(0, 0, 0, 0.06), inset 0 1px 0 0 rgba(255, 255, 255, 0.95)'
            : undefined,
        }}
      >
        {/* Header Section */}
        <div className="flex flex-col items-center text-center space-y-4 pt-2">
          <div className="space-y-1">
            <div
              className="text-3xl font-extrabold tracking-tight"
              style={{
                fontFamily: theme.fonts.heading,
                color: isGlassTheme ? '#090d16' : appliedColors.text,
              }}
            >
              {profile.fullName}
            </div>
            {profile.company && (
              <p
                className="text-sm font-semibold"
                style={{ color: isGlassTheme ? '#334155' : 'inherit', opacity: isGlassTheme ? 1 : 0.6 }}
              >
                {profile.company}
              </p>
            )}
          </div>

          <div className="max-w-xl mx-auto space-y-4 pt-2">
            {profile.jobTitle && (
              <div
                className="inline-flex items-center justify-center px-4 py-2 font-bold shadow-xs"
                style={{
                  background: isGlassTheme
                    ? accentVal
                      ? `color-mix(in srgb, ${accentVal} 14%, rgba(255, 255, 255, 0.92))`
                      : 'rgba(255, 255, 255, 0.92)'
                    : 'rgba(0,0,0,0.03)',
                  border: `1px solid ${accentVal ? `${accentVal}50` : 'rgba(0, 0, 0, 0.1)'}`,
                  borderRadius: '14px',
                  color: '#090d16',
                }}
              >
                <Briefcase className="w-4 h-4 mr-2" style={{ color: accentVal || '#090d16' }} />
                <p className="text-sm font-bold text-[#090d16]">{profile.jobTitle}</p>
              </div>
            )}

            {profile.bio && (
              <p
                className="leading-relaxed whitespace-pre-wrap text-[15px] font-medium"
                style={{ color: isGlassTheme ? '#1e293b' : 'inherit', opacity: isGlassTheme ? 1 : 0.9 }}
              >
                {profile.bio}
              </p>
            )}
          </div>
        </div>

        {/* Links Section */}
        <div className="space-y-4 w-full">
          {profile.links.map((link) => {
            const platformInfo = getPlatformInfo(link.title, link.url);
            const isInstagram = platformInfo?.id === 'instagram';
            const isActiveIg = isInstagram && (interaction.activeField === 'instagram' || interaction.instagramPressed);

            if (platformInfo) {
              const Icon = platformInfo.icon;
              return (
                <div
                  key={link.id}
                  ref={isInstagram ? instagramCardRef : undefined}
                  className={cn(
                    'flex items-center justify-between p-4 transition-transform duration-200',
                    isGlassTheme ? 'backdrop-blur-md' : 'shadow-xs'
                  )}
                  style={{
                    background: isActiveIg && isInstagram ? 'rgba(255, 255, 255, 0.98)' : effectiveLinkBg,
                    border: isActiveIg
                      ? `2px solid ${accentVal || '#E1306C'}`
                      : `1px solid ${effectiveLinkBorder}`,
                    borderRadius: linkRadius,
                    color: effectiveTextColor,
                    boxShadow: isActiveIg
                      ? '0 12px 28px -6px rgba(225, 48, 108, 0.28)'
                      : effectiveLinkShadow,
                    transform: interaction.instagramPressed && isInstagram ? 'scale(0.96)' : 'scale(1)',
                  }}
                >
                  <div className="flex items-center w-full">
                    <div
                      className="w-10 h-10 flex items-center justify-center mr-4 rounded-xl shrink-0 shadow-2xs"
                      style={{
                        background: effectiveIconBg,
                        color: isInstagram ? '#E1306C' : accentVal || '#090d16',
                        border: effectiveIconBorder,
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col flex-1 min-w-0 text-left">
                      <span className="font-extrabold text-[15px]" style={{ color: effectiveTextColor }}>
                        {link.title}
                      </span>
                      <span className="text-xs block truncate font-semibold" style={{ color: effectiveSubtextColor }}>
                        @{platformInfo.username || 'rifelo.id'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={link.id}
                className={cn('flex items-center justify-between p-4', isGlassTheme ? 'backdrop-blur-md' : 'shadow-xs')}
                style={{
                  background: effectiveLinkBg,
                  border: `1px solid ${effectiveLinkBorder}`,
                  borderRadius: linkRadius,
                  color: effectiveTextColor,
                  boxShadow: effectiveLinkShadow,
                }}
              >
                <div className="flex items-center w-full">
                  <div
                    className="w-10 h-10 flex items-center justify-center mr-4 rounded-xl shrink-0 shadow-2xs"
                    style={{
                      background: effectiveIconBg,
                      color: accentVal || '#090d16',
                      border: effectiveIconBorder,
                    }}
                  >
                    <LinkIcon className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col flex-1 min-w-0 text-left">
                    <span className="font-extrabold text-[15px]" style={{ color: effectiveTextColor }}>
                      {link.title}
                    </span>
                    <span className="text-xs block truncate font-semibold" style={{ color: effectiveSubtextColor }}>
                      {link.url.replace(/^https?:\/\//, '')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {profile.email && (
            <div
              className={cn('flex items-center justify-between p-4', isGlassTheme ? 'backdrop-blur-md' : 'shadow-xs')}
              style={{
                background: effectiveLinkBg,
                border: `1px solid ${effectiveLinkBorder}`,
                borderRadius: linkRadius,
                color: effectiveTextColor,
                boxShadow: effectiveLinkShadow,
              }}
            >
              <div className="flex items-center w-full">
                <div
                  className="w-10 h-10 flex items-center justify-center mr-4 rounded-xl shrink-0 shadow-2xs"
                  style={{
                    background: effectiveIconBg,
                    color: accentVal || '#090d16',
                    border: effectiveIconBorder,
                  }}
                >
                  <Mail className="w-5 h-5" />
                </div>
                <span className="truncate font-extrabold flex-1 text-left text-[15px]" style={{ color: effectiveTextColor }}>
                  Email Me
                </span>
              </div>
            </div>
          )}

          {profile.phone && (
            <div
              className={cn('flex items-center justify-between p-4', isGlassTheme ? 'backdrop-blur-md' : 'shadow-xs')}
              style={{
                background: effectiveLinkBg,
                border: `1px solid ${effectiveLinkBorder}`,
                borderRadius: linkRadius,
                color: effectiveTextColor,
                boxShadow: effectiveLinkShadow,
              }}
            >
              <div className="flex items-center w-full">
                <div
                  className="w-10 h-10 flex items-center justify-center mr-4 rounded-xl shrink-0 shadow-2xs"
                  style={{
                    background: isGlassTheme ? 'rgba(37, 211, 102, 0.15)' : effectiveIconBg,
                    color: '#16a34a',
                    border: isGlassTheme ? '1px solid rgba(37, 211, 102, 0.3)' : effectiveIconBorder,
                  }}
                >
                  <MessageCircle className="w-5 h-5" />
                </div>
                <span className="truncate font-extrabold flex-1 text-left text-[15px]" style={{ color: effectiveTextColor }}>
                  WhatsApp
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Message Box */}
        <div
          ref={messageBoxRef}
          className={cn('w-full pt-8 mt-8 border-t', isGlassTheme ? 'border-slate-200/80' : 'border-black/5')}
        >
          <div className="mb-6">
            <h2 className="text-lg font-extrabold tracking-tight text-[#090d16]">Leave a Message</h2>
            <p className="text-sm mt-1 leading-relaxed font-medium text-[#334155]">
              Send a secret message or say hello.
            </p>
          </div>

          <div className="relative grid">
            <div
              className={cn(
                'col-start-1 row-start-1 space-y-4 transition-all duration-300',
                interaction.messageSent ? 'opacity-0 pointer-events-none invisible' : 'opacity-100'
              )}
            >
              <div
                className="w-full px-4 py-3 border rounded-xl text-sm min-h-[46px] flex items-center transition-all"
                style={{
                  background: isGlassTheme ? 'rgba(255, 255, 255, 0.92)' : appliedColors.inputBg,
                  color: interaction.typedName ? '#090d16' : 'rgba(9, 13, 22, 0.45)',
                  borderColor:
                    interaction.activeField === 'name'
                      ? accentVal || '#059669'
                      : isGlassTheme
                        ? 'rgba(0, 0, 0, 0.12)'
                        : appliedColors.inputBorder,
                  boxShadow:
                    interaction.activeField === 'name'
                      ? `0 0 0 2px ${accentVal || '#059669'}33`
                      : undefined,
                }}
              >
                <span>{interaction.typedName || profile.messagePlaceholderName}</span>
                {interaction.activeField === 'name' && (
                  <span className="inline-block w-[2px] h-4 bg-[#059669] ml-0.5 animate-pulse" />
                )}
              </div>

              <div>
                <div
                  className="w-full px-4 py-3 border rounded-xl text-sm min-h-[106px] transition-all text-left leading-relaxed"
                  style={{
                    background: isGlassTheme ? 'rgba(255, 255, 255, 0.92)' : appliedColors.inputBg,
                    color: interaction.typedMessage ? '#090d16' : 'rgba(9, 13, 22, 0.45)',
                    borderColor:
                      interaction.activeField === 'message'
                        ? accentVal || '#059669'
                        : isGlassTheme
                          ? 'rgba(0, 0, 0, 0.12)'
                          : appliedColors.inputBorder,
                    boxShadow:
                      interaction.activeField === 'message'
                        ? `0 0 0 2px ${accentVal || '#059669'}33`
                        : undefined,
                  }}
                >
                  <span>{interaction.typedMessage || profile.messagePlaceholderContent}</span>
                  {interaction.activeField === 'message' && (
                    <span className="inline-block w-[2px] h-4 bg-[#059669] ml-0.5 align-middle animate-pulse" />
                  )}
                </div>
                <p className="mt-1 text-right text-[11px] tabular-nums opacity-50 text-[#090d16]">
                  {interaction.typedMessage.length}/1000
                </p>
              </div>

              <div
                className="w-full flex items-center justify-center px-6 py-3.5 text-sm font-bold rounded-xl shadow-sm transition-transform duration-150"
                style={{
                  background: appliedColors.primary,
                  color: '#ffffff',
                  transform: interaction.activeField === 'send' ? 'scale(0.97)' : 'scale(1)',
                }}
              >
                <Send className="w-4 h-4 mr-2" />
                Send Message
              </div>
            </div>

            {interaction.messageSent && (
              <div
                className="col-start-1 row-start-1 h-full w-full rounded-2xl p-6 flex flex-col items-center justify-center text-center z-10"
                style={{
                  background: 'rgba(255, 255, 255, 0.94)',
                  border: '1px solid rgba(0, 0, 0, 0.08)',
                }}
              >
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center mb-3"
                  style={{ background: `${appliedColors.primary}20` }}
                >
                  <CheckCircle2 className="w-6 h-6" style={{ color: appliedColors.primary }} />
                </div>
                <h3 className="font-semibold text-base text-[#090d16]">Message Sent!</h3>
                <p className="text-sm mt-1 opacity-75 text-[#334155]">
                  Your message has been securely delivered.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
