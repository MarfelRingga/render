import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Eye, EyeOff } from 'lucide-react';
import { HeroPhoneMockup, type ScreenStage } from './components/HeroPhoneMockup';
import { DEMO_PROMO_PROFILE } from './data/demoProfile';
import type { PromoInteractionState } from './components/PublicProfileScreen';

const TOTAL_DURATION_MS = 12200;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export default function App() {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [angled, setAngled] = useState(true);
  const [ratio, setRatio] = useState<'9:16' | '4:5' | '1:1'>('9:16');
  const [bgTheme, setBgTheme] = useState<'sand' | 'obsidian' | 'cream'>('sand');
  const [cleanStage, setCleanStage] = useState(false);

  const [tapRippleKey, setTapRippleKey] = useState(0);
  const prevRipplePhaseRef = useRef(false);

  const lastTickRef = useRef<number | null>(null);
  const messageBoxRef = useRef<HTMLDivElement | null>(null);
  const instagramCardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      lastTickRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastTickRef.current !== null) {
        const dt = (now - lastTickRef.current) * speed;
        setElapsedMs((prev) => {
          const next = prev + dt;
          return next >= TOTAL_DURATION_MS ? 0 : next;
        });
      }
      lastTickRef.current = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed]);

  // Fire NFC gold tap ripple right as phone wakes at t >= 500ms
  useEffect(() => {
    const isLit = elapsedMs >= 500;
    if (isLit && !prevRipplePhaseRef.current) {
      setTapRippleKey((k) => k + 1);
    }
    prevRipplePhaseRef.current = isLit;
  }, [elapsedMs]);

  const timeline = useMemo(() => {
    const t = elapsedMs;

    // 0.0s - 0.5s: Screen off
    // 0.5s - 2.1s: /t/token resolves
    // 2.1s - 10.6s: /u/user interactive scroll & actions
    // 10.6s - 12.2s: Instagram destination launch
    let stage: ScreenStage = 'asleep';
    let addressText = `rifelo.id/t/${DEMO_PROMO_PROFILE.token}`;
    let redirectProgress = 0;

    if (t >= 500 && t < 2100) {
      stage = 'token-redirect';
      redirectProgress = clamp01((t - 500) / 1450);
    } else if (t >= 2100 && t < 10700) {
      stage = 'profile';
      addressText = `rifelo.id/u/${DEMO_PROMO_PROFILE.username}`;
    } else if (t >= 10700) {
      stage = 'instagram-launch';
      addressText = 'instagram.com/rifelo.id';
    }

    // Max scroll inside 390x844 screen (~430px brings Leave a Message cleanly into frame)
    const maxScrollPx = 435;
    let scrollOffsetPx = 0;
    if (t >= 2700 && t < 4100) {
      scrollOffsetPx = Math.round(maxScrollPx * easeInOutCubic((t - 2700) / 1400));
    } else if (t >= 4100 && t < 8200) {
      scrollOffsetPx = maxScrollPx;
    } else if (t >= 8200 && t < 9500) {
      scrollOffsetPx = Math.round(maxScrollPx * (1 - easeInOutCubic((t - 8200) / 1300)));
    }

    // Typing into Message Box (4.3s - 7.8s)
    const nameStr = DEMO_PROMO_PROFILE.promoMessageName;
    const msgStr = DEMO_PROMO_PROFILE.promoMessageBody;

    let typedName = '';
    let typedMessage = '';
    let activeField: PromoInteractionState['activeField'] = 'none';
    let messageSent = false;
    let instagramPressed = false;

    if (t >= 4300 && t < 5300) {
      activeField = 'name';
      const count = Math.floor(clamp01((t - 4400) / 750) * nameStr.length);
      typedName = nameStr.slice(0, count);
    } else if (t >= 5300 && t < 7300) {
      activeField = 'message';
      typedName = nameStr;
      const count = Math.floor(clamp01((t - 5400) / 1700) * msgStr.length);
      typedMessage = msgStr.slice(0, count);
    } else if (t >= 7300 && t < 7650) {
      activeField = 'send';
      typedName = nameStr;
      typedMessage = msgStr;
    } else if (t >= 7650 && t < 9200) {
      typedName = nameStr;
      typedMessage = msgStr;
      messageSent = true;
    }

    if (t >= 9750 && t < 10700) {
      activeField = 'instagram';
      instagramPressed = t >= 10200 && t < 10650;
    }

    // Simulated touch cursor position inside 390x740 viewport
    let cursor = { visible: false, xPercent: 50, yPercent: 50, pressing: false };
    if (t >= 4150 && t < 4450) {
      cursor = { visible: true, xPercent: 50, yPercent: 45, pressing: t >= 4250 };
    } else if (t >= 5200 && t < 5450) {
      cursor = { visible: true, xPercent: 50, yPercent: 60, pressing: t >= 5280 };
    } else if (t >= 7150 && t < 7650) {
      cursor = { visible: true, xPercent: 50, yPercent: 83, pressing: t >= 7320 && t < 7580 };
    } else if (t >= 9650 && t < 10680) {
      cursor = { visible: true, xPercent: 50, yPercent: 54, pressing: t >= 10200 && t < 10550 };
    }

    return {
      stage,
      addressText,
      redirectProgress,
      scrollOffsetPx,
      cursor,
      interaction: {
        typedName,
        typedMessage,
        activeField,
        messageSent,
        instagramPressed,
      } satisfies PromoInteractionState,
    };
  }, [elapsedMs]);

  const bgStyles =
    bgTheme === 'sand'
      ? 'bg-[#F4F3EE] text-[#0c0e0b]'
      : bgTheme === 'cream'
        ? 'bg-[#EAE6CB] text-[#1A1A1A]'
        : 'bg-[#050505] text-white';

  const stageRatioClass =
    ratio === '9:16'
      ? 'w-[360px] h-[640px]'
      : ratio === '4:5'
        ? 'w-[420px] h-[525px]'
        : 'w-[480px] h-[480px]';

  return (
    <div className="min-h-screen bg-[#0c0e0b] text-white flex flex-col items-center justify-center p-4 sm:p-8 gap-6">
      {/* Promo Video Canvas Stage */}
      <div
        className={`relative rounded-3xl overflow-hidden shadow-2xl flex items-center justify-center transition-all duration-300 ${stageRatioClass} ${bgStyles}`}
      >
        <HeroPhoneMockup
          profile={DEMO_PROMO_PROFILE}
          stage={timeline.stage}
          addressText={timeline.addressText}
          redirectProgress={timeline.redirectProgress}
          tapRippleKey={tapRippleKey}
          angled={angled}
          scale={ratio === '9:16' ? 0.68 : 0.56}
          scrollOffsetPx={timeline.scrollOffsetPx}
          interaction={timeline.interaction}
          cursor={timeline.cursor}
          messageBoxRef={messageBoxRef}
          instagramCardRef={instagramCardRef}
        />

        {cleanStage && (
          <button
            type="button"
            onClick={() => setCleanStage(false)}
            className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/40 text-white text-[11px] font-medium opacity-20 hover:opacity-100 transition-opacity"
          >
            Controls
          </button>
        )}
      </div>

      {/* Studio Controls */}
      {!cleanStage && (
        <div className="w-full max-w-2xl bg-white/5 border border-white/10 rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#d4af37] text-black text-xs font-bold hover:bg-[#f3d98b] transition-colors"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setElapsedMs(0);
                  setIsPlaying(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/10 text-white text-xs font-semibold hover:bg-white/15"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restart
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {(['9:16', '4:5', '1:1'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRatio(r)}
                  className={`px-2.5 py-1.5 rounded-lg font-semibold ${
                    ratio === r ? 'bg-white text-black' : 'bg-white/10 text-white/70'
                  }`}
                >
                  {r}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setAngled((a) => !a)}
                className={`px-2.5 py-1.5 rounded-lg font-semibold ${
                  angled ? 'bg-white text-black' : 'bg-white/10 text-white/70'
                }`}
              >
                {angled ? 'Hero 3D' : 'Front'}
              </button>

              {(['sand', 'obsidian', 'cream'] as const).map((bg) => (
                <button
                  key={bg}
                  type="button"
                  onClick={() => setBgTheme(bg)}
                  className={`px-2.5 py-1.5 rounded-lg font-semibold capitalize ${
                    bgTheme === bg ? 'bg-white text-black' : 'bg-white/10 text-white/70'
                  }`}
                >
                  {bg}
                </button>
              ))}

              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="px-2 py-1.5 rounded-lg bg-white/10 text-white font-semibold"
              >
                <option value={0.75} className="text-black">0.75x</option>
                <option value={1} className="text-black">1x</option>
                <option value={1.25} className="text-black">1.25x</option>
              </select>

              <button
                type="button"
                onClick={() => setCleanStage(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-white/80 hover:text-white"
                title="Hide controls for screen recording"
              >
                {cleanStage ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                Clean
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <input
              type="range"
              min={0}
              max={TOTAL_DURATION_MS}
              value={elapsedMs}
              onChange={(e) => {
                setIsPlaying(false);
                setElapsedMs(Number(e.target.value));
              }}
              className="w-full accent-[#d4af37]"
            />
            <div className="flex justify-between text-[11px] text-white/60 tabular-nums">
              <span>Stage: {timeline.stage}</span>
              <span>{(elapsedMs / 1000).toFixed(2)}s / {(TOTAL_DURATION_MS / 1000).toFixed(2)}s</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
