/**
 * ShortTemplate — shared building blocks for all 15s portrait shorts.
 * 1080×1920 · 30fps · 450 frames
 * Standard timing: HOOK(0-80) S1(80-230) S2(230-370) CTA(370-450)
 */

import React from "react";
import {
  AbsoluteFill, OffthreadVideo,
  interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { theme } from "../theme";
import { BgMesh, Grain, LogoMark, SceneFade, Vignette, WordReveal } from "../components/shared";

// ── Palette ───────────────────────────────────────────────────
export const C = {
  teal: "#0d6e6e", tealDk: "#0a4a4a", tealBr: "#1a9090",
  coral: "#e07a5f", golden: "#c8944a", gold2: "#e8b870",
  purple: "#7b5ea7", purpleBr: "#9d80cc",
  mint: "#2d9e78", mintBr: "#4dbf98",
  amber: "#c8724a", amberBr: "#e89060",
  bg: "#091f1f", bgDk: "#071a1a",
  text: "#faf5ee", textDim: "rgba(240,230,211,0.72)",
};

// ── Standard timing ───────────────────────────────────────────
export const T = {
  HOOK: { from: 0,   dur: 80  },
  S1:   { from: 80,  dur: 150 },
  S2:   { from: 230, dur: 140 },
  CTA:  { from: 370, dur: 80  },
};

// ── Phone mockup ──────────────────────────────────────────────
export const Phone: React.FC<{
  startFrom: number; delay?: number; scrollY?: number; height?: number; src?: string;
}> = ({ startFrom, delay = 0, scrollY = 0, height = 500, src = "clip_host_manage.mp4" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 100, mass: 1 } });
  const breathe = 1 + Math.sin(frame / 42) * 0.004;
  return (
    <div style={{
      opacity: p,
      transform: `translateY(${interpolate(p, [0, 1], [60, 0])}px) scale(${interpolate(p, [0, 1], [0.92, 1]) * breathe})`,
      width: 420, height, borderRadius: 26, overflow: "hidden",
      boxShadow: `0 40px 90px rgba(0,0,0,0.65), 0 0 0 1.5px rgba(255,255,255,0.1), 0 0 60px ${C.teal}33`,
      flexShrink: 0,
    }}>
      <div style={{
        height: 44, background: `linear-gradient(135deg, ${C.tealDk}, ${C.teal})`,
        display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px",
      }}>
        <div style={{ width: 20, height: 20, borderRadius: "50%", background: "rgba(255,255,255,0.2)" }} />
        <span style={{ fontFamily: theme.fonts.body, fontSize: 11, fontWeight: 700, color: "white", letterSpacing: 0.8 }}>WELLNESS&amp;VENUE</span>
        <div style={{ width: 28, height: 28, borderRadius: "50%", background: C.tealBr, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="12" height="8" viewBox="0 0 24 16" fill="none"><path d="M2 10 Q6 4 10 10 Q14 16 18 10 Q22 4 24 10" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" /></svg>
        </div>
      </div>
      <OffthreadVideo
        src={staticFile(src)}
        startFrom={startFrom}
        style={{ width: "100%", height: height - 44, objectFit: "cover", objectPosition: `center ${scrollY}%` }}
      />
    </div>
  );
};

// ── Animated pills ────────────────────────────────────────────
export const PillRow: React.FC<{ items: Array<{ label: string; color?: string }>; delay?: number }> = ({ items, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: "center", maxWidth: 900 }}>
      {items.map((item, i) => {
        const color = item.color ?? C.teal;
        const p = spring({ frame: frame - delay - i * 7, fps, config: { damping: 14, stiffness: 180, mass: 0.6 } });
        return (
          <div key={i} style={{
            opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})`,
            background: `${color}22`, border: `1.5px solid ${color}55`,
            borderRadius: 100, padding: "10px 24px",
            fontFamily: theme.fonts.body, fontSize: 22, fontWeight: 700, color,
          }}>{item.label}</div>
        );
      })}
    </div>
  );
};

// ── HookScene ─────────────────────────────────────────────────
export const HookScene: React.FC<{
  line1: string; line1Color?: string; line2?: string; line2Color?: string; sub: string;
  bg?: string; primary?: string; accent?: string;
}> = ({ line1, line1Color, line2, line2Color, sub, bg = C.bg, primary = C.teal, accent = C.coral }) => (
  <SceneFade fadeInEnd={10}>
    <AbsoluteFill style={{ background: bg }}>
      <BgMesh primary={primary} accent={accent} base={bg} />
      <Grain />
      <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36, padding: "0 64px", direction: "rtl" }}>
        <LogoMark size={52} delay={0} />
        <div style={{ textAlign: "center" }}>
          <WordReveal text={line1} delay={10} per={3}
            style={{ justifyContent: "center", gap: 20, fontSize: 88 }}
            wordStyle={{ fontFamily: theme.fonts.display, fontSize: 88, fontWeight: 700, color: line1Color ?? C.text, lineHeight: 1.1, letterSpacing: "-1px" }}
          />
          {line2 && <WordReveal text={line2} delay={22} per={3}
            style={{ justifyContent: "center", gap: 18, fontSize: 76, marginTop: 10 }}
            wordStyle={{ fontFamily: theme.fonts.display, fontSize: 76, fontWeight: 700, color: line2Color ?? C.gold2, lineHeight: 1.1 }}
          />}
        </div>
        <div style={{ fontFamily: theme.fonts.body, fontSize: 24, color: C.textDim, textAlign: "center", lineHeight: 1.65 }}>{sub}</div>
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  </SceneFade>
);

// ── TextScene ─────────────────────────────────────────────────
export const TextScene: React.FC<{
  emoji?: string; line1: string; line1Color?: string; line2?: string; line2Color?: string; body?: string;
  bg?: string; primary?: string; accent?: string;
}> = ({ emoji, line1, line1Color, line2, line2Color, body, bg = C.bg, primary = C.teal, accent = C.coral }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 8, fps, config: theme.spring.smooth });
  return (
    <SceneFade>
      <AbsoluteFill style={{ background: bg }}>
        <BgMesh primary={primary} accent={accent} base={bg} />
        <Grain />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, padding: "0 64px", direction: "rtl", textAlign: "center" }}>
          {emoji && <div style={{ fontSize: 72, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.7, 1])})` }}>{emoji}</div>}
          <div style={{ opacity: p }}>
            <div style={{ fontFamily: theme.fonts.display, fontSize: 68, fontWeight: 700, color: line1Color ?? C.text, lineHeight: 1.1 }}>{line1}</div>
            {line2 && <div style={{ fontFamily: theme.fonts.display, fontSize: 60, fontWeight: 700, color: line2Color ?? C.gold2, lineHeight: 1.1, marginTop: 8 }}>{line2}</div>}
          </div>
          {body && <div style={{ fontFamily: theme.fonts.body, fontSize: 24, color: C.textDim, lineHeight: 1.65, opacity: p }}>{body}</div>}
        </AbsoluteFill>
        <Vignette />
      </AbsoluteFill>
    </SceneFade>
  );
};

// ── PhoneTextScene ────────────────────────────────────────────
export const PhoneTextScene: React.FC<{
  clipStart: number; scrollY?: number; height?: number; src?: string;
  title: string; titleColor?: string; sub?: string;
  bg?: string; primary?: string; accent?: string;
}> = ({ clipStart, scrollY = 0, height = 500, src, title, titleColor, sub, bg = C.bg, primary = C.teal, accent = C.coral }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 18, fps, config: theme.spring.smooth });
  return (
    <SceneFade>
      <AbsoluteFill style={{ background: bg }}>
        <BgMesh primary={primary} accent={accent} base={bg} />
        <Grain />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, padding: "50px 50px", direction: "rtl" }}>
          <div style={{ position: "absolute", top: 48 }}><LogoMark size={34} delay={0} /></div>
          <Phone startFrom={clipStart} delay={6} scrollY={scrollY} height={height} src={src} />
          <div style={{ opacity: p, textAlign: "center" }}>
            <div style={{ fontFamily: theme.fonts.display, fontSize: 48, fontWeight: 700, color: titleColor ?? C.gold2 }}>{title}</div>
            {sub && <div style={{ fontFamily: theme.fonts.body, fontSize: 22, color: C.textDim, marginTop: 10, lineHeight: 1.6 }}>{sub}</div>}
          </div>
        </AbsoluteFill>
        <Vignette />
      </AbsoluteFill>
    </SceneFade>
  );
};

// ── PillScene ─────────────────────────────────────────────────
export const PillScene: React.FC<{
  heading: string; pills: Array<{ label: string; color?: string }>;
  bg?: string; primary?: string; accent?: string;
}> = ({ heading, pills, bg = C.bg, primary = C.teal, accent = C.coral }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 8, fps, config: theme.spring.smooth });
  return (
    <SceneFade>
      <AbsoluteFill style={{ background: bg }}>
        <BgMesh primary={primary} accent={accent} base={bg} />
        <Grain />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36, padding: "60px 60px", direction: "rtl" }}>
          <LogoMark size={36} delay={0} />
          <div style={{ opacity: p, fontFamily: theme.fonts.display, fontSize: 60, fontWeight: 700, color: C.text, textAlign: "center" }}>{heading}</div>
          <PillRow items={pills} delay={14} />
        </AbsoluteFill>
        <Vignette />
      </AbsoluteFill>
    </SceneFade>
  );
};

// ── CtaScene ──────────────────────────────────────────────────
export const CtaScene: React.FC<{
  headline: string; button: string;
  bg?: string; primary?: string; accent?: string;
}> = ({ headline, button, bg = C.bg, primary = C.teal, accent = C.coral }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ctaP = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 180, mass: 0.7 } });
  const pulse = 1 + Math.sin(frame / 14) * 0.022;
  const urlP = spring({ frame: frame - 20, fps, config: theme.spring.smooth });
  return (
    <SceneFade fadeInEnd={6}>
      <AbsoluteFill style={{ background: bg }}>
        <BgMesh primary={primary} accent={accent} base={bg} />
        <Grain />
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 28, direction: "rtl" }}>
          <LogoMark size={56} delay={0} />
          <WordReveal text={headline} delay={8} per={4}
            style={{ justifyContent: "center", gap: 18, fontSize: 80 }}
            wordStyle={{ fontFamily: theme.fonts.display, fontSize: 80, fontWeight: 700, color: C.text, letterSpacing: "-0.5px" }}
          />
          <div style={{
            opacity: ctaP, transform: `scale(${interpolate(ctaP, [0, 1], [0.85, 1]) * pulse})`,
            background: `linear-gradient(135deg, ${accent}, ${C.golden})`,
            borderRadius: 100, padding: "22px 64px",
            fontFamily: theme.fonts.body, fontWeight: 900, fontSize: 32, color: "white",
            boxShadow: `0 0 50px ${accent}66, 0 16px 50px rgba(0,0,0,0.4)`,
          }}>{button}</div>
          <div style={{ opacity: urlP, fontFamily: theme.fonts.body, fontSize: 22, color: C.textDim, letterSpacing: "0.05em", direction: "ltr" }}>
            wellness-and-venue.vercel.app
          </div>
        </AbsoluteFill>
        <Vignette />
      </AbsoluteFill>
    </SceneFade>
  );
};
