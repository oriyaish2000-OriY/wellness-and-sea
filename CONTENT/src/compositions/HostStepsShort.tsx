/**
 * HostStepsShort — 15s portrait short: "3 שלבים ל-בוקר שעובד"
 * 1080×1920, 30fps, 450 frames
 * Format: fast checklist — hook → 3 animated steps → dashboard reveal → CTA
 */

import React from "react";
import {
  AbsoluteFill, OffthreadVideo, Sequence,
  interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { theme } from "../theme";
import { useFonts } from "../components/FontLoader";
import { BgMesh, Grain, LogoMark, SceneFade, Vignette, WordReveal } from "../components/shared";

const C = {
  teal: "#0d6e6e", tealDk: "#0a4a4a", tealBr: "#1a9090",
  coral: "#e07a5f", golden: "#c8944a", gold2: "#e8b870",
  cream: "#faf5ee", bg: "#091f1f",
  text: "#faf5ee", textDim: "rgba(240,230,211,0.72)",
};

const T = {
  HOOK:  { from: 0,   dur: 70  },
  S1:    { from: 70,  dur: 95  },
  S2:    { from: 165, dur: 95  },
  S3:    { from: 260, dur: 95  },
  DASH:  { from: 355, dur: 55  },
  CTA:   { from: 410, dur: 40  },
};

// ── Minimal phone ────────────────────────────────────────────
const Phone: React.FC<{ startFrom: number; delay?: number; scrollY?: number }> = ({ startFrom, delay = 0, scrollY = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 100, mass: 1 } });
  const breathe = 1 + Math.sin(frame / 42) * 0.004;
  return (
    <div style={{
      opacity: p,
      transform: `translateX(${interpolate(p, [0, 1], [-60, 0])}px) scale(${interpolate(p, [0, 1], [0.9, 1]) * breathe})`,
      width: 400, height: 520, borderRadius: 26, overflow: "hidden",
      boxShadow: `0 40px 90px rgba(0,0,0,0.65), 0 0 0 1.5px rgba(255,255,255,0.1), 0 0 60px ${C.teal}33`,
      flexShrink: 0,
    }}>
      <div style={{
        height: 42, background: `linear-gradient(135deg, ${C.tealDk}, ${C.teal})`,
        display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px",
      }}>
        <div style={{ width: 20, height: 20, borderRadius: "50%", background: "rgba(255,255,255,0.2)" }} />
        <span style={{ fontFamily: theme.fonts.body, fontSize: 11, fontWeight: 700, color: "white", letterSpacing: 0.8, direction: "ltr" }}>WELLNESS&amp;VENUE</span>
        <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.tealBr, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="12" height="8" viewBox="0 0 24 16" fill="none">
            <path d="M2 10 Q6 4 10 10 Q14 16 18 10 Q22 4 24 10" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      </div>
      <OffthreadVideo
        src={staticFile("clip_host_manage.mp4")}
        startFrom={startFrom}
        style={{ width: "100%", height: 478, objectFit: "cover", objectPosition: `center ${scrollY}%` }}
      />
    </div>
  );
};

// ── Animated step card ───────────────────────────────────────
const StepCard: React.FC<{
  num: string; color: string;
  title: string; sub: string;
  icon: string; delay?: number; clipStart: number; scrollY?: number;
}> = ({ num, color, title, sub, icon, delay = 0, clipStart, scrollY = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 120, mass: 0.9 } });
  const checkP = spring({ frame: frame - delay - 20, fps, config: { damping: 12, stiffness: 220, mass: 0.4 } });

  return (
    <SceneFade>
      <AbsoluteFill style={{ background: C.bg }}>
        <BgMesh primary={C.teal} accent={color} base={C.bg} />
        <Grain />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 32, padding: "50px 50px", direction: "rtl" }}>
          <div style={{ position: "absolute", top: 48 }}><LogoMark size={34} delay={0} /></div>

          {/* Step number + check */}
          <div style={{
            opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`,
            display: "flex", alignItems: "center", gap: 20,
          }}>
            <div style={{
              width: 72, height: 72, borderRadius: "50%",
              background: `linear-gradient(135deg, ${color}, ${color}88)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: `0 0 40px ${color}55`,
              fontFamily: theme.fonts.display, fontSize: 36, fontWeight: 700, color: "white",
            }}>{num}</div>
            <div style={{ opacity: checkP, transform: `scale(${interpolate(checkP, [0, 1], [0.5, 1])})`, fontSize: 48 }}>✓</div>
          </div>

          {/* Title */}
          <div style={{ textAlign: "center" }}>
            <div style={{ fontFamily: theme.fonts.display, fontSize: 60, fontWeight: 700, color: C.text, lineHeight: 1.1, opacity: p }}>{title}</div>
            <div style={{ fontFamily: theme.fonts.body, fontSize: 26, color: C.textDim, marginTop: 10, opacity: p }}>{sub}</div>
          </div>

          {/* Phone showing this step */}
          <Phone startFrom={clipStart} delay={6} scrollY={scrollY} />

          {/* Icon badge */}
          <div style={{
            opacity: p, transform: `translateY(${interpolate(p, [0, 1], [20, 0])}px)`,
            background: `${color}22`, border: `1.5px solid ${color}44`,
            borderRadius: 100, padding: "10px 24px",
            fontFamily: theme.fonts.body, fontSize: 22, fontWeight: 700, color,
          }}>{icon}</div>
        </AbsoluteFill>
        <Vignette />
      </AbsoluteFill>
    </SceneFade>
  );
};

// ── Hook ─────────────────────────────────────────────────────
const HookScene: React.FC = () => (
  <SceneFade fadeInEnd={10}>
    <AbsoluteFill style={{ background: C.bg }}>
      <BgMesh primary={C.teal} accent={C.coral} base={C.bg} />
      <Grain />
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36, padding: "0 64px", direction: "rtl" }}>
        <LogoMark size={52} delay={0} />
        <div style={{ textAlign: "center" }}>
          <WordReveal text="3 שלבים." delay={10} per={3}
            style={{ justifyContent: "center", gap: 20, fontSize: 96 }}
            wordStyle={{ fontFamily: theme.fonts.display, fontSize: 96, fontWeight: 700, color: C.text, lineHeight: 1.1, letterSpacing: "-1.5px" }}
          />
          <WordReveal text="בוקר שעובד." delay={22} per={3}
            style={{ justifyContent: "center", gap: 20, fontSize: 76, marginTop: 10 }}
            wordStyle={{ fontFamily: theme.fonts.display, fontSize: 76, fontWeight: 700, color: C.gold2, lineHeight: 1.1, letterSpacing: "-1px" }}
          />
        </div>
        <div style={{ fontFamily: theme.fonts.body, fontSize: 24, color: C.textDim, textAlign: "center", lineHeight: 1.6 }}>
          כל מה שצריך כדי שהמרחב שלך<br />יתחיל לעבוד בשבילך.
        </div>
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  </SceneFade>
);

// ── Dashboard reveal ─────────────────────────────────────────
const DashReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 8, fps, config: theme.spring.smooth });
  return (
    <SceneFade>
      <AbsoluteFill style={{ background: C.bg }}>
        <BgMesh primary={C.teal} accent={C.golden} base={C.bg} />
        <Grain />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, padding: "50px 50px", direction: "rtl" }}>
          <Phone startFrom={4500} delay={0} scrollY={60} />
          <div style={{ opacity: p, transform: `translateY(${interpolate(p, [0, 1], [20, 0])}px)`, textAlign: "center" }}>
            <div style={{ fontFamily: theme.fonts.display, fontSize: 48, fontWeight: 700, color: C.gold2, lineHeight: 1.1 }}>לוח הבקרה מוכן.</div>
            <div style={{ fontFamily: theme.fonts.body, fontSize: 22, color: C.textDim, marginTop: 10 }}>מנהל הזמנות, חללים ועריכה — במקום אחד.</div>
          </div>
        </AbsoluteFill>
        <Vignette />
      </AbsoluteFill>
    </SceneFade>
  );
};

// ── CTA ──────────────────────────────────────────────────────
const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ctaP = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 180, mass: 0.7 } });
  const pulse = 1 + Math.sin(frame / 14) * 0.022;
  const urlP = spring({ frame: frame - 18, fps, config: theme.spring.smooth });
  return (
    <SceneFade fadeInEnd={6}>
      <AbsoluteFill style={{ background: C.bg }}>
        <BgMesh primary={C.teal} accent={C.coral} base={C.bg} />
        <Grain />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, direction: "rtl" }}>
          <LogoMark size={56} delay={0} />
          <WordReveal text="מתחילים?" delay={8} per={4}
            style={{ justifyContent: "center", gap: 18, fontSize: 80 }}
            wordStyle={{ fontFamily: theme.fonts.display, fontSize: 80, fontWeight: 700, color: C.text, letterSpacing: "-0.5px" }}
          />
          <div style={{
            opacity: ctaP, transform: `scale(${interpolate(ctaP, [0, 1], [0.85, 1]) * pulse})`,
            background: `linear-gradient(135deg, ${C.coral}, ${C.golden})`,
            borderRadius: 100, padding: "22px 64px",
            fontFamily: theme.fonts.body, fontWeight: 900, fontSize: 32, color: "white",
            boxShadow: `0 0 50px ${C.coral}66, 0 16px 50px rgba(0,0,0,0.4)`,
          }}>פרסם את החלל — חינם</div>
          <div style={{ opacity: urlP, fontFamily: theme.fonts.body, fontSize: 22, color: C.textDim, letterSpacing: "0.05em", direction: "ltr" }}>
            wellness-and-venue.vercel.app
          </div>
        </AbsoluteFill>
        <Vignette />
      </AbsoluteFill>
    </SceneFade>
  );
};

// ── ROOT ─────────────────────────────────────────────────────
export const HostStepsShort: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}><HookScene /></Sequence>
      <Sequence from={T.S1.from}   durationInFrames={T.S1.dur}>
        <StepCard num="1" color={C.teal} title="פרסם את החלל" sub="שם, עיר, תיאור ותמונות" icon="🏠 פרטי המקום" delay={6} clipStart={0} scrollY={20} />
      </Sequence>
      <Sequence from={T.S2.from}   durationInFrames={T.S2.dur}>
        <StepCard num="2" color={C.coral} title="הגדר זמינות" sub="ימים, שעות ומחיר לשעה" icon="⏰ שעות ומחיר" delay={6} clipStart={3600} scrollY={0} />
      </Sequence>
      <Sequence from={T.S3.from}   durationInFrames={T.S3.dur}>
        <StepCard num="3" color={C.golden} title="קבל הזמנות" sub="מדריכים מוצאים אותך ומזמינים" icon="📲 הזמנות מגיעות" delay={6} clipStart={4650} scrollY={40} />
      </Sequence>
      <Sequence from={T.DASH.from} durationInFrames={T.DASH.dur}><DashReveal /></Sequence>
      <Sequence from={T.CTA.from}  durationInFrames={T.CTA.dur}><CtaScene /></Sequence>
    </AbsoluteFill>
  );
};
