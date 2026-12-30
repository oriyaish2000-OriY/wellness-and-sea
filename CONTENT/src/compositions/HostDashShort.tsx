/**
 * HostDashShort — 15s portrait short: "לוח הבקרה"
 * 1080×1920, 30fps, 450 frames
 * Focus: host dashboard management (bookings, venues, publish)
 * Recording: clip_host_manage.mp4
 *   150s = 4500f: host dashboard menu open
 *   155s = 4650f: החללים שלי with "דק ים" card + פרסמי button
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
  cream: "#faf5ee", bg: "#071a1a",
  text: "#faf5ee", textDim: "rgba(240,230,211,0.72)",
};

// ── Timing ──────────────────────────────────────────────────
const T = {
  HOOK:  { from: 0,   dur: 75  },
  NAV:   { from: 75,  dur: 120 },
  CARD:  { from: 195, dur: 130 },
  BOOK:  { from: 325, dur: 80  },
  CTA:   { from: 405, dur: 45  },
};

// ── Phone mockup ────────────────────────────────────────────
const Phone: React.FC<{ startFrom: number; delay?: number; scrollY?: number; height?: number }> = ({
  startFrom, delay = 0, scrollY = 0, height = 580,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 20, stiffness: 100, mass: 1 } });
  const breathe = 1 + Math.sin(frame / 44) * 0.004;
  return (
    <div style={{
      opacity: p,
      transform: `translateY(${interpolate(p, [0, 1], [60, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1]) * breathe})`,
      width: 460, height, borderRadius: 28, overflow: "hidden",
      boxShadow: `0 50px 110px rgba(0,0,0,0.7), 0 0 0 1.5px rgba(255,255,255,0.1), 0 0 70px ${C.teal}44`,
      flexShrink: 0,
    }}>
      <div style={{
        height: 46, background: `linear-gradient(135deg, ${C.tealDk}, ${C.teal})`,
        display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px",
      }}>
        <div style={{ width: 22, height: 22, borderRadius: "50%", background: "rgba(255,255,255,0.18)" }} />
        <span style={{ fontFamily: theme.fonts.body, fontSize: 12, fontWeight: 700, color: "white", letterSpacing: 0.8, direction: "ltr" }}>
          WELLNESS&amp;VENUE
        </span>
        <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.tealBr, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="14" height="9" viewBox="0 0 24 16" fill="none">
            <path d="M2 10 Q6 4 10 10 Q14 16 18 10 Q22 4 24 10" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      </div>
      <OffthreadVideo
        src={staticFile("clip_host_manage.mp4")}
        startFrom={startFrom}
        style={{ width: "100%", height: height - 46, objectFit: "cover", objectPosition: `center ${scrollY}%` }}
      />
    </div>
  );
};

// ── Stat card ───────────────────────────────────────────────
const StatCard: React.FC<{ icon: string; value: string; label: string; delay?: number }> = ({ icon, value, label, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 14, stiffness: 160, mass: 0.65 } });
  const breathe = 1 + Math.sin((frame - delay) / 28) * 0.012;
  return (
    <div style={{
      opacity: p,
      transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px) scale(${breathe})`,
      background: "rgba(255,255,255,0.07)", backdropFilter: "blur(16px)",
      border: "1px solid rgba(255,255,255,0.14)", borderRadius: 20,
      padding: "20px 28px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
      direction: "rtl", flex: 1,
    }}>
      <span style={{ fontSize: 30 }}>{icon}</span>
      <span style={{ fontFamily: theme.fonts.display, fontSize: 36, fontWeight: 700, color: C.gold2, lineHeight: 1 }}>{value}</span>
      <span style={{ fontFamily: theme.fonts.body, fontSize: 17, color: C.textDim, textAlign: "center" }}>{label}</span>
    </div>
  );
};

// ── Hook scene ──────────────────────────────────────────────
const HookScene: React.FC = () => (
  <SceneFade fadeInEnd={10}>
    <AbsoluteFill style={{ background: C.bg }}>
      <BgMesh primary={C.teal} accent={C.coral} base={C.bg} />
      <Grain />
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 40, padding: "0 60px", direction: "rtl" }}>
        <LogoMark size={52} delay={0} />
        <div style={{ textAlign: "center" }}>
          <WordReveal text="הבוקר. פתחת." delay={10} per={3}
            style={{ justifyContent: "center", gap: 18, fontSize: 80 }}
            wordStyle={{ fontFamily: theme.fonts.display, fontSize: 80, fontWeight: 700, color: C.text, lineHeight: 1.1, letterSpacing: "-1px" }}
          />
          <WordReveal text="הזמנה חיכתה." delay={24} per={3}
            style={{ justifyContent: "center", gap: 18, fontSize: 80, marginTop: 10 }}
            wordStyle={{ fontFamily: theme.fonts.display, fontSize: 80, fontWeight: 700, color: C.gold2, lineHeight: 1.1, letterSpacing: "-1px" }}
          />
        </div>
        <div style={{ fontFamily: theme.fonts.body, fontSize: 24, color: C.textDim, textAlign: "center", lineHeight: 1.6 }}>
          כך נראה הבוקר של בעל חלל ב-WELLNESS&amp;VENUE.
        </div>
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  </SceneFade>
);

// ── Nav / Dashboard scene ────────────────────────────────────
const NavScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const textP = spring({ frame: frame - 20, fps, config: theme.spring.smooth });
  return (
    <SceneFade>
      <AbsoluteFill style={{ background: C.bg }}>
        <BgMesh primary={C.teal} accent={C.coral} base={C.bg} />
        <Grain />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 32, padding: "50px 50px", direction: "rtl" }}>
          <div style={{ position: "absolute", top: 48 }}><LogoMark size={36} delay={0} /></div>
          <div style={{ opacity: textP, transform: `translateY(${interpolate(textP, [0, 1], [-16, 0])}px)`, textAlign: "center", marginTop: 40 }}>
            <div style={{ fontFamily: theme.fonts.display, fontSize: 52, fontWeight: 700, color: C.text, lineHeight: 1.1 }}>לוח הבקרה</div>
            <div style={{ fontFamily: theme.fonts.display, fontSize: 44, fontWeight: 700, color: C.gold2, lineHeight: 1.1 }}>של בעל החלל</div>
          </div>
          <Phone startFrom={4500} delay={6} scrollY={0} height={500} />
          <div style={{ display: "flex", gap: 16, width: "100%" }}>
            {[
              { icon: "🏠", value: "החללים", label: "שלי" },
              { icon: "📅", value: "הזמנות", label: "בזמן אמת" },
              { icon: "✏️", value: "עריכה", label: "ופרסום" },
            ].map((s, i) => <StatCard key={i} {...s} delay={18 + i * 10} />)}
          </div>
        </AbsoluteFill>
        <Vignette />
      </AbsoluteFill>
    </SceneFade>
  );
};

// ── Venue card scene ─────────────────────────────────────────
const CardScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const textP = spring({ frame: frame - 18, fps, config: theme.spring.smooth });
  return (
    <SceneFade>
      <AbsoluteFill style={{ background: C.bg }}>
        <BgMesh primary={C.teal} accent={C.coral} base={C.bg} />
        <Grain />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, padding: "50px 50px", direction: "rtl" }}>
          <Phone startFrom={4650} delay={4} scrollY={40} height={540} />
          <div style={{ opacity: textP, transform: `translateY(${interpolate(textP, [0, 1], [20, 0])}px)`, textAlign: "center", width: "100%" }}>
            <div style={{ fontFamily: theme.fonts.display, fontSize: 44, fontWeight: 700, color: C.gold2 }}>החלל שלך. הסיפור שלך.</div>
            <div style={{ fontFamily: theme.fonts.body, fontSize: 22, color: C.textDim, marginTop: 10, lineHeight: 1.6 }}>
              תמונות, תיאור, מחיר —<br />עורכים ומפרסמים תוך שניות.
            </div>
          </div>
        </AbsoluteFill>
        <Vignette />
      </AbsoluteFill>
    </SceneFade>
  );
};

// ── Booking scene ────────────────────────────────────────────
const BookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 10, fps, config: theme.spring.smooth });
  return (
    <SceneFade>
      <AbsoluteFill style={{ background: C.bg }}>
        <BgMesh primary={C.teal} accent={C.coral} base={C.bg} />
        <Grain />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 32, padding: "0 60px", direction: "rtl" }}>
          <div style={{ opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.88, 1])})`, textAlign: "center" }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>📲</div>
            <div style={{ fontFamily: theme.fonts.display, fontSize: 54, fontWeight: 700, color: C.text, lineHeight: 1.1 }}>
              מדריך הזמין.
            </div>
            <div style={{ fontFamily: theme.fonts.display, fontSize: 54, fontWeight: 700, color: C.gold2, lineHeight: 1.1, marginTop: 8 }}>
              אתה מאשר.
            </div>
            <div style={{ fontFamily: theme.fonts.body, fontSize: 24, color: C.textDim, marginTop: 20, lineHeight: 1.6 }}>
              הפלטפורמה מנהלת את השאר —<br />התשלום, האישור, התיאום.
            </div>
          </div>
        </AbsoluteFill>
        <Vignette />
      </AbsoluteFill>
    </SceneFade>
  );
};

// ── CTA scene ────────────────────────────────────────────────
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
          <WordReveal text="פתח את הדלת." delay={8} per={4}
            style={{ justifyContent: "center", gap: 18, fontSize: 72 }}
            wordStyle={{ fontFamily: theme.fonts.display, fontSize: 72, fontWeight: 700, color: C.text, letterSpacing: "-0.5px" }}
          />
          <div style={{
            opacity: ctaP, transform: `scale(${interpolate(ctaP, [0, 1], [0.85, 1]) * pulse})`,
            background: `linear-gradient(135deg, ${C.coral}, ${C.golden})`,
            borderRadius: 100, padding: "22px 64px",
            fontFamily: theme.fonts.body, fontWeight: 900, fontSize: 32, color: "white",
            boxShadow: `0 0 50px ${C.coral}66, 0 16px 50px rgba(0,0,0,0.4)`,
          }}>הצטרף חינם</div>
          <div style={{ opacity: urlP, fontFamily: theme.fonts.body, fontSize: 22, color: C.textDim, letterSpacing: "0.05em", direction: "ltr" }}>
            wellness-and-venue.vercel.app
          </div>
        </AbsoluteFill>
        <Vignette />
      </AbsoluteFill>
    </SceneFade>
  );
};

// ── ROOT ────────────────────────────────────────────────────
export const HostDashShort: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}><HookScene /></Sequence>
      <Sequence from={T.NAV.from}  durationInFrames={T.NAV.dur}><NavScene /></Sequence>
      <Sequence from={T.CARD.from} durationInFrames={T.CARD.dur}><CardScene /></Sequence>
      <Sequence from={T.BOOK.from} durationInFrames={T.BOOK.dur}><BookScene /></Sequence>
      <Sequence from={T.CTA.from}  durationInFrames={T.CTA.dur}><CtaScene /></Sequence>
    </AbsoluteFill>
  );
};
