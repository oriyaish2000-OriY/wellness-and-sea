/**
 * BrandShorts — 4 brand/awareness 15s portrait shorts (1080×1920, 450f)
 */
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { useFonts } from "../components/FontLoader";
import { C, T, HookScene, TextScene, PillScene, CtaScene } from "./ShortTemplate";

const SPACE_TYPES = [
  { label: "🍽️ מסעדה", color: C.coral },
  { label: "🧘 סטודיו", color: C.teal },
  { label: "🏙️ גג", color: C.purple },
  { label: "🌿 גינה", color: C.mint },
  { label: "🍷 יקב", color: C.golden },
  { label: "🖼️ גלריה", color: C.amber },
];

const CITIES_IL = [
  { label: "תל אביב", color: C.teal },
  { label: "חיפה", color: C.coral },
  { label: "ירושלים", color: C.purple },
  { label: "אילת", color: C.mint },
  { label: "נתניה", color: C.golden },
  { label: "באר שבע", color: C.amber },
];

// ── 17. BrandMissionShort ─────────────────────────────────────
export const BrandMissionShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="WELLNESS&VENUE." line1Color={C.gold2}
        line2="מרחב פוגש תנועה." sub="הפלטפורמה שמחברת בין מרחבים למדריכים." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <TextScene emoji="🏛️" line1="מרחבים שפתוחים בבוקר." line1Color={C.text}
        body="מסעדות, סטודיות, גגות, גינות — מחכים למדריכים שיביאו אותם לחיים." />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <TextScene emoji="🧘" line1="מדריכים שמחפשים מרחב." line1Color={C.gold2}
        body="יוגה, פילאטיס, מדיטציה, ריפוי — מוצאים כאן את הבית המקצועי שלהם." />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מצטרף?" button="התחל עכשיו — חינם" />
    </Sequence>
  </AbsoluteFill>
); };

// ── 18. BrandIsraelShort ──────────────────────────────────────
export const BrandIsraelShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="מתל אביב" line2="עד אילת." sub="מרחבי בריאות בכל פינה של ישראל." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <PillScene heading="מרחב קרוב אליך" pills={CITIES_IL} />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <TextScene emoji="🗺️" line1="כל עיר. כל בוקר." line2="כל מרחב." line2Color={C.gold2}
        body="הפלטפורמה הישראלית לבריאות ורווחה — בכל מקום שאתה נמצא." />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מתחיל?" button="הצטרף עכשיו" />
    </Sequence>
  </AbsoluteFill>
); };

// ── 19. BrandCommunityShort ───────────────────────────────────
export const BrandCommunityShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="קהילה. מרחב." line2="תרגול." sub="שלוש מילים. תנועה שלמה." primary={C.teal} accent={C.purple} />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <TextScene emoji="🤝" line1="מדריכים ומרחבים." line2="חיבור שעובד." line2Color={C.gold2}
        body="WELLNESS&VENUE בונה קהילת בריאות ישראלית — מרחב אחד בכל פעם." primary={C.teal} accent={C.purple} />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <TextScene emoji="🌟" line1="הצטרף לתנועה." line2="היה חלק מהסיפור." line2Color={C.purpleBr}
        body="אלפי אנשים שמביאים את הבריאות לחיים — כל בוקר." primary={C.teal} accent={C.purple} />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="חלק?" button="הצטרף עכשיו" primary={C.teal} accent={C.purple} />
    </Sequence>
  </AbsoluteFill>
); };

// ── 20. BrandRevealShort ──────────────────────────────────────
export const BrandRevealShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="שני עולמות." line2="פלטפורמה אחת." sub="הפגישה שמשנה את הבוקר הישראלי." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <TextScene emoji="🏛️" line1="לבעלי מרחב:" line1Color={C.gold2}
        line2="שעות הבוקר הפכו לנכס." body="המרחב שלך עובד — גם כשאתה לא פתוח ללקוחות." />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <TextScene emoji="🧘" line1="למדריכים:" line1Color={C.tealBr}
        line2="מרחב מושלם. בלי בירוקרטיה." body="מוצאים, מזמינים, מתרגלים. פשוט." />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מצטרף?" button="התחל עכשיו — חינם" />
    </Sequence>
  </AbsoluteFill>
); };
