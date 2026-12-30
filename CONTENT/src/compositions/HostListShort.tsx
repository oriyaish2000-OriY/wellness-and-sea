/**
 * HostListShort — 15s portrait short: "פרסם את החלל"
 * 1080×1920, 30fps, 450 frames
 * Flow: Hook → Form step → Amenities → Pricing → Dashboard → CTA
 * Recording: clip_host_manage.mp4 (185.9s, 30fps)
 *   0s   = פרטי המקום form
 *   90s  = amenities (מה כלול?)
 *   120s = שעות ומחיר
 *   150s = host dashboard (החללים שלי / פרסמי)
 */

import React from "react";
import {
  AbsoluteFill, Easing, OffthreadVideo, Sequence,
  interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { theme } from "../theme";
import { useFonts } from "../components/FontLoader";
import { BgMesh, Grain, LogoMark, SceneFade, Vignette, WordReveal } from "../components/shared";

const C = {
  teal: "#0d6e6e", tealDk: "#0a4a4a", tealBr: "#1a9090",
  coral: "#e07a5f", golden: "#c8944a", gold2: "#e8b870",
  cream: "#faf5ee", bg: "#0a4a4a",
  text: "#faf5ee", textDim: "rgba(240,230,211,0.72)",
};

// ── Timing @ 30fps ──────────────────────────────────────────
const T = {
  HOOK:  { from: 0,   dur: 80  },
  STEP1: { from: 80,  dur: 100 },
  STEP2: { from: 180, dur: 90  },
  STEP3: { from: 270, dur: 90  },
  DASH:  { from: 360, dur: 50  },
  CTA:   { from: 410, dur: 40  },
};
// Total = 450f = 15s

// ── Phone mockup wrapping the real recording ────────────────
const PhoneMock: React.FC<{ startFrom: number; delay?: number; scrollY?: number }> = ({
  startFrom, delay = 0, scrollY = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 90, mass: 1 } });
  const breathe = 1 + Math.sin(frame / 40) * 0.004;
  return (
    <div style={{
      opacity: p,
      transform: `translateY(${interpolate(p, [0, 1], [80, 0])}px) scale(${interpolate(p, [0, 1], [0.9, 1]) * breathe})`,
      width: 440,
      height: 620,
      borderRadius: 32,
      overflow: "hidden",
      boxShadow: `0 40px 100px rgba(0,0,0,0.65), 0 0 0 1.5px rgba(255,255,255,0.12), 0 0 60px ${C.teal}33`,
      background: C.cream,
      flexShrink: 0,
      alignSelf: "center",
    }}>
      {/* Top bar */}
      <div style={{
        height: 44,
        background: `linear-gradient(135deg, ${C.tealDk}, ${C.teal})`,
        display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px",
      }}>
        <div style={{ width: 20, height: 20, borderRadius: "50%", background: "rgba(255,255,255,0.2)" }} />
        <span style={{ fontFamily: theme.fonts.body, fontSize: 12, fontWeight: 700, color: "white", letterSpacing: 0.8, direction: "ltr" }}>
          WELLNESS&amp;VENUE
        </span>
        <div style={{ width: 30, height: 30, borderRadius: "50%", background: C.tealBr, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="14" height="9" viewBox="0 0 24 16" fill="none">
            <path d="M2 10 Q6 4 10 10 Q14 16 18 10 Q22 4 24 10" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      </div>
      {/* Recording */}
      <OffthreadVideo
        src={staticFile("clip_host_manage.mp4")}
        startFrom={startFrom}
        style={{ width: "100%", height: 576, objectFit: "cover", objectPosition: `center ${scrollY}%` }}
      />
    </div>
  );
};

// ── Badge chip ──────────────────────────────────────────────
const Badge: React.FC<{ text: string; color?: string; delay?: number }> = ({ text, color = C.teal, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 14, stiffness: 200, mass: 0.5 } });
  return (
    <div style={{
      opacity: p, transform: `translateY(${interpolate(p, [0, 1], [-12, 0])}px)`,
      display: "inline-flex", alignItems: "center", gap: 8,
      background: `${color}22`, border: `1.5px solid ${color}55`,
      borderRadius: 100, padding: "8px 22px", direction: "rtl",
    }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: color, boxShadow: `0 0 8px ${color}` }} />
      <span style={{ fontFamily: theme.fonts.body, fontSize: 20, fontWeight: 700, color, letterSpacing: "0.08em" }}>{text}</span>
    </div>
  );
};

// ── Bullet row ──────────────────────────────────────────────
const Bullet: React.FC<{ icon: string; text: string; delay?: number }> = ({ icon, text, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 160, mass: 0.7 } });
  return (
    <div style={{
      opacity: p, transform: `translateX(${interpolate(p, [0, 1], [30, 0])}px)`,
      display: "flex", alignItems: "center", gap: 12, direction: "rtl",
      background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)",
      borderRadius: 14, padding: "12px 20px", backdropFilter: "blur(8px)",
    }}>
      <span style={{ fontSize: 24 }}>{icon}</span>
      <span style={{ fontFamily: theme.fonts.body, fontSize: 22, color: C.text, fontWeight: 600 }}>{text}</span>
    </div>
  );
};

// ── Portrait split scene ────────────────────────────────────
const PortraitScene: React.FC<{
  badge: string; badgeColor?: string;
  headline: string; headlineGold?: string;
  bullets: { icon: string; text: string }[];
  clipStart: number; scrollY?: number;
}> = ({ badge, badgeColor = C.teal, headline, headlineGold, bullets, clipStart, scrollY = 0 }) => (
  <SceneFade>
    <AbsoluteFill style={{ background: C.bg }}>
      <BgMesh primary={C.teal} accent={C.coral} base={C.bg} />
      <Grain />
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 50px", gap: 28, direction: "rtl" }}>
        {/* Logo */}
        <div style={{ position: "absolute", top: 48 }}><LogoMark size={36} delay={0} /></div>

        {/* Badge */}
        <div style={{ marginTop: 40 }}><Badge text={badge} color={badgeColor} delay={4} /></div>

        {/* Headline */}
        <div style={{ textAlign: "center" }}>
          <WordReveal text={headline} delay={12} per={4}
            style={{ justifyContent: "center", gap: 16, fontSize: 56 }}
            wordStyle={{ fontFamily: theme.fonts.display, fontSize: 56, fontWeight: 700, color: C.text, lineHeight: 1.1, letterSpacing: "-0.5px" }}
          />
          {headlineGold && (
            <WordReveal text={headlineGold} delay={22} per={4}
              style={{ justifyContent: "center", gap: 16, fontSize: 56 }}
              wordStyle={{ fontFamily: theme.fonts.display, fontSize: 56, fontWeight: 700, color: C.gold2, lineHeight: 1.1, letterSpacing: "-0.5px" }}
            />
          )}
        </div>

        {/* Phone mockup */}
        <PhoneMock startFrom={clipStart} delay={8} scrollY={scrollY} />

        {/* Bullets */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
          {bullets.map((b, i) => <Bullet key={i} {...b} delay={20 + i * 12} />)}
        </div>
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  </SceneFade>
);

// ── Hook scene ──────────────────────────────────────────────
const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pills = ["מסעדה", "גג", "חצר", "סטודיו", "גלריה"];
  return (
    <SceneFade fadeInEnd={10}>
      <AbsoluteFill style={{ background: C.bg }}>
        <BgMesh primary={C.teal} accent={C.coral} base={C.bg} />
        <Grain />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36, padding: "0 60px", direction: "rtl" }}>
          <LogoMark size={52} delay={0} />
          <div style={{ textAlign: "center" }}>
            <WordReveal text="החלל שלך." delay={10} per={3}
              style={{ justifyContent: "center", gap: 20, fontSize: 88 }}
              wordStyle={{ fontFamily: theme.fonts.display, fontSize: 88, fontWeight: 700, color: C.text, lineHeight: 1.1, letterSpacing: "-1px" }}
            />
            <WordReveal text="מדריכים מחפשים." delay={22} per={3}
              style={{ justifyContent: "center", gap: 20, fontSize: 72, marginTop: 8 }}
              wordStyle={{ fontFamily: theme.fonts.display, fontSize: 72, fontWeight: 700, color: C.gold2, lineHeight: 1.1, letterSpacing: "-0.5px" }}
            />
          </div>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
            {pills.map((v, i) => {
              const p = spring({ frame: frame - 42 - i * 7, fps, config: { damping: 14, stiffness: 160, mass: 0.6 } });
              return (
                <div key={v} style={{
                  opacity: p, transform: `translateY(${interpolate(p, [0, 1], [18, 0])}px)`,
                  background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: 100, padding: "10px 24px",
                  fontFamily: theme.fonts.body, fontSize: 22, fontWeight: 600, color: C.textDim,
                  backdropFilter: "blur(8px)",
                }}>{v}</div>
              );
            })}
          </div>
        </AbsoluteFill>
        <Vignette />
      </AbsoluteFill>
    </SceneFade>
  );
};

// ── CTA scene ───────────────────────────────────────────────
const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ctaP = spring({ frame: frame - 10, fps, config: { damping: 14, stiffness: 180, mass: 0.7 } });
  const pulse = 1 + Math.sin(frame / 14) * 0.022;
  return (
    <SceneFade fadeInEnd={8}>
      <AbsoluteFill style={{ background: C.bg }}>
        <BgMesh primary={C.teal} accent={C.coral} base={C.bg} />
        <Grain />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 32, direction: "rtl" }}>
          <LogoMark size={56} delay={0} />
          <WordReveal text="מוכן לפרסם?" delay={8} per={4}
            style={{ justifyContent: "center", gap: 20, fontSize: 76 }}
            wordStyle={{ fontFamily: theme.fonts.display, fontSize: 76, fontWeight: 700, color: C.text, letterSpacing: "-0.5px" }}
          />
          <div style={{
            opacity: ctaP, transform: `scale(${interpolate(ctaP, [0, 1], [0.85, 1]) * pulse})`,
            background: `linear-gradient(135deg, ${C.coral}, ${C.golden})`,
            borderRadius: 100, padding: "22px 64px",
            fontFamily: theme.fonts.body, fontWeight: 900, fontSize: 32, color: "white",
            boxShadow: `0 0 50px ${C.coral}66, 0 16px 50px rgba(0,0,0,0.4)`,
          }}>
            הצטרף חינם
          </div>
          {(() => {
            const p = spring({ frame: frame - 20, fps, config: theme.spring.smooth });
            return <div style={{ opacity: p, fontFamily: theme.fonts.body, fontSize: 22, color: C.textDim, letterSpacing: "0.05em", direction: "ltr" }}>wellness-and-venue.vercel.app</div>;
          })()}
        </AbsoluteFill>
        <Vignette />
      </AbsoluteFill>
    </SceneFade>
  );
};

// ── Dashboard reveal scene ──────────────────────────────────
const DashScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 6, fps, config: theme.spring.smooth });
  return (
    <SceneFade fadeInEnd={8}>
      <AbsoluteFill style={{ background: C.bg }}>
        <BgMesh primary={C.teal} accent={C.coral} base={C.bg} />
        <Grain />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, direction: "rtl" }}>
          <PhoneMock startFrom={4500} delay={0} scrollY={80} />
          <div style={{ opacity: p, transform: `translateY(${interpolate(p, [0, 1], [20, 0])}px)`, textAlign: "center" }}>
            <div style={{ fontFamily: theme.fonts.display, fontSize: 44, fontWeight: 700, color: C.gold2, lineHeight: 1.2 }}>
              לוח הבקרה שלך מוכן.
            </div>
            <div style={{ fontFamily: theme.fonts.body, fontSize: 24, color: C.textDim, marginTop: 8 }}>
              הזמנות, חללים, הגדרות — הכל במקום אחד.
            </div>
          </div>
        </AbsoluteFill>
        <Vignette />
      </AbsoluteFill>
    </SceneFade>
  );
};

// ── ROOT ────────────────────────────────────────────────────
export const HostListShort: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Sequence from={T.HOOK.from}  durationInFrames={T.HOOK.dur}><HookScene /></Sequence>
      <Sequence from={T.STEP1.from} durationInFrames={T.STEP1.dur}>
        <PortraitScene badge="שלב 1 — פרטי המקום" badgeColor={C.teal}
          headline="רשום את החלל" headlineGold="ב-5 דקות"
          bullets={[{ icon: "🏠", text: "שם, עיר, תיאור קצר" }, { icon: "📐", text: "גודל וקיבולת מקסימלית" }]}
          clipStart={0} scrollY={30} />
      </Sequence>
      <Sequence from={T.STEP2.from} durationInFrames={T.STEP2.dur}>
        <PortraitScene badge="שלב 2 — מה כלול?" badgeColor={C.coral}
          headline="הגדר את" headlineGold="השירותים שלך"
          bullets={[{ icon: "❄️", text: "מיזוג, מקלחת, Wi-Fi" }, { icon: "🔊", text: "מערכת שמע, חנייה, נגישות" }]}
          clipStart={2700} scrollY={20} />
      </Sequence>
      <Sequence from={T.STEP3.from} durationInFrames={T.STEP3.dur}>
        <PortraitScene badge="שלב 3 — זמינות ומחיר" badgeColor={C.golden}
          headline="קבע שעות ומחיר" headlineGold="המערכת מנהלת הכל"
          bullets={[{ icon: "⏰", text: "07:00–12:00 שעות הבוקר" }, { icon: "📅", text: "אתה קובע את הימים" }]}
          clipStart={3600} scrollY={0} />
      </Sequence>
      <Sequence from={T.DASH.from}  durationInFrames={T.DASH.dur}><DashScene /></Sequence>
      <Sequence from={T.CTA.from}   durationInFrames={T.CTA.dur}><CtaScene /></Sequence>
    </AbsoluteFill>
  );
};
