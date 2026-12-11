import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, Lock, RefreshCw, Wifi, Radio, Instagram } from 'lucide-react';
import { PublicProfileScreen, type PromoInteractionState } from './PublicProfileScreen';
import type { DemoProfileData } from '../data/demoProfile';

export type ScreenStage = 'asleep' | 'token-redirect' | 'profile' | 'instagram-launch';

interface HeroPhoneMockupProps {
  profile: DemoProfileData;
  stage: ScreenStage;
  addressText: string;
  redirectProgress: number;
  tapRippleKey: number;
  angled?: boolean;
  scale?: number;
  scrollOffsetPx: number;
  interaction: PromoInteractionState;
  cursor?: { visible: boolean; xPercent: number; yPercent: number; pressing: boolean };
  messageBoxRef?: React.RefObject<HTMLDivElement | null>;
  instagramCardRef?: React.RefObject<HTMLDivElement | null>;
}

/**
 * Exact 1:1 port of Rifelo's Homepage Hero Phone Mockup (EcosystemPhone.tsx):
 * - 416x872 physical chassis, 390x844 OLED screen viewport
 * - Identical 3D perspective angle, layered edge shadow, side buttons, 9:41 bar, and Safari URL bar
 */
export function HeroPhoneMockup({
  profile,
  stage,
  addressText,
  redirectProgress,
  tapRippleKey,
  angled = true,
  scale = 0.72,
  scrollOffsetPx,
  interaction,
  cursor,
  messageBoxRef,
  instagramCardRef,
}: HeroPhoneMockupProps) {
  const isScreenOn = stage !== 'asleep';
  const boxW = Math.round(416 * scale);
  const boxH = Math.round(872 * scale);

  return (
    <div className="relative flex items-center justify-center shrink-0">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-black/15 rounded-full blur-[80px] pointer-events-none" />

      <div
        className="relative shrink-0 flex justify-center"
        style={{ width: `${boxW}px`, height: `${boxH}px` }}
      >
        <div
          className="w-[416px] h-[872px] origin-top shrink-0"
          style={{ transform: `scale(${scale}) ${angled ? '' : 'translateZ(0)'}` }}
        >
          {/* Physical Smartphone Chassis (Exact Homepage Hero dimensions & bevel shadows) */}
          <div
            className={`w-[416px] h-[872px] bg-[#0c0d12] rounded-[3.4rem] p-[13px] border-[3.5px] flex flex-col relative shrink-0 select-none ${
              angled
                ? 'border-[#2f3540] [transform:perspective(920px)_rotateY(22deg)_rotateX(2deg)_rotateZ(-1deg)] shadow-[-2px_0.5px_0_#1e222a,-4px_1px_0_#1a1e25,-6px_1.5px_0_#161920,-8px_2px_0_#12151b,-10px_2.5px_0_#0e1015,-12px_3px_0_#2b303a,-26px_28px_52px_-12px_rgba(0,0,0,0.42)]'
                : 'border-slate-700/80 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.08)]'
            }`}
          >
            {/* Realistic Physical Buttons on Edge */}
            <div className={`absolute ${angled ? '-left-[9px]' : '-left-[5.5px]'} top-28 w-[3.5px] h-7 bg-slate-700 rounded-l-sm`} />
            <div className={`absolute ${angled ? '-left-[9px]' : '-left-[5.5px]'} top-40 w-[3.5px] h-12 bg-slate-700 rounded-l-sm`} />
            <div className={`absolute ${angled ? '-left-[9px]' : '-left-[5.5px]'} top-56 w-[3.5px] h-12 bg-slate-700 rounded-l-sm`} />
            <div className="absolute -right-[5.5px] top-44 w-[3.5px] h-16 bg-slate-700 rounded-r-sm" />

            {/* Top Speaker Ear-piece */}
            <div className="w-16 h-1 bg-slate-800 rounded-full mx-auto mb-1.5 opacity-80" />

            {/* Phone Screen Viewport (Exact 390px x 844px) */}
            <div
              className={`w-[390px] h-[844px] rounded-[2.5rem] overflow-hidden flex flex-col relative shadow-inner transition-colors duration-500 ${
                angled ? '[clip-path:inset(0_round_2.5rem)] isolate' : '[transform:translateZ(0)]'
              }`}
              style={{
                background: !isScreenOn
                  ? '#050608'
                  : 'linear-gradient(135deg, #eef2f6 0%, #f8fafc 50%, #e2e8f0 100%)',
              }}
            >
              {/* Dark OLED asleep screen overlay */}
              <AnimatePresence>
                {!isScreenOn && (
                  <motion.div
                    key="phone-screen-off"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute -inset-[2px] rounded-[2.5rem] z-40 bg-[#050608] flex flex-col items-center justify-between py-24 px-8 pointer-events-none select-none"
                  >
                    <div className="mt-6 flex flex-col items-center gap-3 opacity-80">
                      <div className="w-16 h-16 rounded-full border border-white/25 flex items-center justify-center">
                        <Wifi className="w-6 h-6 text-white/80 rotate-90" />
                      </div>
                      <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-white/70">
                        NFC Ready
                      </span>
                    </div>
                    <p className="text-center text-sm font-medium text-white/40 tracking-wide">
                      Tap wristband to connect
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Concentric NFC tap ripple in Rifelo Gold (#D4AF37) */}
              {tapRippleKey > 0 && (
                <div
                  key={tapRippleKey}
                  style={{ left: '22%', top: '24%' }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
                >
                  {[0, 0.1].map((delay, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ scale: 0.2, opacity: 0.85 }}
                      animate={{ scale: 3.4, opacity: 0 }}
                      transition={{ duration: 0.75, delay, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute -inset-8 rounded-full border-2 border-[#D4AF37]"
                    />
                  ))}
                </div>
              )}

              {/* Underlying Screen UI */}
              <div
                className={`w-full flex-1 min-h-0 flex flex-col transition-opacity duration-300 ${
                  isScreenOn ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                {/* Native Status Bar */}
                <div className="h-10 px-6 flex items-center justify-between text-xs font-semibold select-none shrink-0 z-30 relative text-slate-900">
                  <span className="tracking-tight font-medium">9:41</span>
                  <div className="flex items-center gap-1.5 opacity-90 text-[10px]">
                    <div className="flex items-end gap-[1.5px] h-2.5">
                      <div className="w-[2px] h-1 bg-current rounded-2xs" />
                      <div className="w-[2px] h-1.5 bg-current rounded-2xs" />
                      <div className="w-[2px] h-2 bg-current rounded-2xs" />
                      <div className="w-[2px] h-2.5 bg-current rounded-2xs" />
                    </div>
                    <span className="text-[9px] font-bold">5G</span>
                    <div className="w-4 h-2.5 border border-current rounded-xs p-[1px] flex items-center">
                      <div className="w-full h-full bg-current rounded-2xs" />
                    </div>
                  </div>
                </div>

                {/* Mobile Browser Address Bar */}
                <div className="w-full px-4 py-2 flex items-center justify-between shrink-0 z-30 border-b bg-slate-100 border-slate-200/80 text-slate-800 relative">
                  <div className="w-5 h-5 flex items-center justify-center opacity-40">
                    <Globe className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 max-w-[270px] mx-2 h-7 px-3 rounded-full flex items-center justify-center gap-1.5 text-[11px] font-medium tracking-tight bg-white border border-slate-200/90 text-slate-700 shadow-2xs">
                    <Lock className="w-3 h-3 shrink-0 text-slate-700" />
                    <span className="font-body tabular-nums text-[11.5px] select-none font-semibold truncate">
                      {addressText}
                    </span>
                  </div>
                  <div className="w-5 h-5 flex items-center justify-center opacity-40">
                    <RefreshCw className={`w-3 h-3 ${stage === 'token-redirect' ? 'animate-spin' : ''}`} />
                  </div>
                  {stage === 'token-redirect' && (
                    <div
                      className="absolute bottom-0 left-0 h-[2px] bg-[#D4AF37] transition-all duration-100"
                      style={{ width: `${Math.min(100, Math.round(redirectProgress * 100))}%` }}
                    />
                  )}
                </div>

                {/* Main Viewport Area */}
                <div className="relative flex-1 min-h-0 w-full overflow-hidden">
                  {/* Stage 1: /t/token Resolving Screen */}
                  {stage === 'token-redirect' && (
                    <div className="absolute inset-0 bg-[#F4F3EE] text-[#0c0e0b] flex flex-col items-center justify-center p-8 text-center z-20">
                      <div className="w-12 h-12 rounded-2xl bg-white border border-[#0c0e0b]/10 shadow-sm flex items-center justify-center mb-4">
                        <Radio className="w-5 h-5 text-[#D4AF37] animate-pulse" />
                      </div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0c0e0b]/50 mb-1">
                        NFC Tag Detected
                      </p>
                      <p className="text-sm font-semibold text-[#0c0e0b]">
                        Opening profile...
                      </p>
                    </div>
                  )}

                  {/* Stage 2+: /u/user Dynamic Profile with programmatic scroll */}
                  {(stage === 'profile' || stage === 'instagram-launch') && (
                    <div
                      className="w-full will-change-transform"
                      style={{ transform: `translate3d(0, ${-scrollOffsetPx}px, 0)` }}
                    >
                      <PublicProfileScreen
                        profile={profile}
                        interaction={interaction}
                        messageBoxRef={messageBoxRef}
                        instagramCardRef={instagramCardRef}
                      />
                    </div>
                  )}

                  {/* Stage 3: Instagram Launch Card Overlay */}
                  <AnimatePresence>
                    {stage === 'instagram-launch' && (
                      <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 bg-white z-30 flex flex-col items-center justify-center p-8 text-center"
                      >
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] flex items-center justify-center text-white shadow-lg mb-4">
                          <Instagram className="w-8 h-8" />
                        </div>
                        <p className="text-lg font-extrabold tracking-tight text-slate-900">
                          @rifelo.id
                        </p>
                        <p className="text-sm text-slate-500 mt-1">
                          Opening Instagram profile...
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Simulated Touch Cursor */}
                  {cursor?.visible && (
                    <div
                      className={`absolute z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 ${
                        cursor.pressing ? 'scale-75' : 'scale-100'
                      }`}
                      style={{
                        left: `${cursor.xPercent}%`,
                        top: `${cursor.yPercent}%`,
                      }}
                    >
                      <div
                        className={`w-8 h-8 rounded-full border-2 shadow-lg transition-colors ${
                          cursor.pressing
                            ? 'bg-[#D4AF37]/45 border-[#D4AF37]'
                            : 'bg-slate-900/20 border-white/90 backdrop-blur-xs'
                        }`}
                      />
                    </div>
                  )}
                </div>

                {/* Bottom iOS Home Indicator Bar */}
                <div className="h-5 w-full shrink-0 flex items-center justify-center relative z-20 pointer-events-none">
                  <div className="w-36 h-1 rounded-full bg-slate-900/30" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
