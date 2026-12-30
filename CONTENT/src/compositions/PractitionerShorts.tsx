/**
 * PractitionerShorts — 5 practitioner-focused 15s portrait shorts (1080×1920, 450f)
 */
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { useFonts } from "../components/FontLoader";
import { C, T, HookScene, TextScene, PhoneTextScene, PillScene, CtaScene } from "./ShortTemplate";

const QUIET_SPACES = [
  { label: "🧘 סטודיו", color: C.purple },
  { label: "🌿 גינה", color: C.mint },
  { label: "🏡 מושב", color: C.teal },
  { label: "🖼️ גלריה", color: C.amber },
  { label: "🌊 חוף", color: C.tealBr },
  { label: "🏮 בוטיק", color: C.coral },
];

const CITIES = [
  { label: "תל אביב", color: C.teal },
  { label: "חיפה", color: C.coral },
  { label: "ירושלים", color: C.purple },
  { label: "נתניה", color: C.mint },
  { label: "הרצליה", color: C.golden },
  { label: "רמת גן", color: C.amber },
];

// ── 7. PractitionerFindShort ──────────────────────────────────
export const PractitionerFindShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="מרחב שמרגיש נכון." line2="כבר קיים." line2Color={C.gold2}
        sub="המקום שבו הטיפול שלך קורה." primary={C.purple} accent={C.mint} />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <PillScene heading="המרחב שמתאים לך" pills={QUIET_SPACES} primary={C.purple} accent={C.mint} />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <TextScene emoji="🤲" line1="מרפאים. מדריכים." line2="מחנכים." line2Color={C.purpleBr}
        body="כולם מוצאים כאן מרחב שמדבר בשפה שלהם." primary={C.purple} accent={C.mint} />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מוצאת מרחב?" button="חפשי עכשיו — חינם" primary={C.purple} accent={C.mint} />
    </Sequence>
  </AbsoluteFill>
); };

// ── 8. PractitionerFlowShort ──────────────────────────────────
export const PractitionerFlowShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="הטיפול מתחיל" line2="מהמקום." sub="מרחב נכון — חלק בלתי נפרד מהריפוי."
        primary={C.purple} accent={C.coral} />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <TextScene emoji="🌙" line1="שקט. אור נכון." line2="אנרגיה נכונה." line2Color={C.purpleBr}
        body="המרחב הוא לא רקע. הוא חלק מהחוויה." primary={C.purple} accent={C.coral} />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <TextScene emoji="🌸" line1="מאות מרחבים" line2="שהוגדרו בשבילך." line2Color={C.gold2}
        body="מסוננים לפי שקט, אווירה וסוג פעילות." primary={C.purple} accent={C.coral} />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מוצאת?" button="חפשי מרחב עכשיו" primary={C.purple} accent={C.coral} />
    </Sequence>
  </AbsoluteFill>
); };

// ── 9. PractitionerClientShort ────────────────────────────────
export const PractitionerClientShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="הלקוח הגיע." line2="המקום מוכן." sub="חוויה שלמה מתחילה עם מרחב."
        primary={C.mint} accent={C.purple} />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <TextScene emoji="🚪" line1="פתחת את הדלת." line2="הלקוח הרגיש את זה." line2Color={C.gold2}
        body="מרחב מדויק לך — מייצר ביטחון ללקוח מהרגע הראשון." primary={C.mint} accent={C.purple} />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <PhoneTextScene clipStart={0} scrollY={20} title="מצאי מרחב שמרגיש נכון."
        sub="חפשי לפי עיר, אווירה וסוג פעילות." primary={C.mint} accent={C.purple} />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מוכנה?" button="חפשי עכשיו" primary={C.mint} accent={C.purple} />
    </Sequence>
  </AbsoluteFill>
); };

// ── 10. PractitionerMorningShort ──────────────────────────────
export const PractitionerMorningShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="לפני שהיום מתחיל." line2="הכל מסודר." sub="שגרת בוקר עם מרחב שמוכן לך."
        primary={C.purple} accent={C.amber} />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <TextScene emoji="🌅" line1="הזמנה מאושרת." line2="המפתח מחכה." line2Color={C.gold2}
        body="ללא שיחות, ללא אי-ודאות. מגיעה. מטפלת. יוצאת." primary={C.purple} accent={C.amber} />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <TextScene emoji="✨" line1="מכאן הופכים" line2="תרגול לאומנות." line2Color={C.purpleBr}
        body="כשהמרחב מדויק — אתה חופשית להיות שם לגמרי." primary={C.purple} accent={C.amber} />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מתחילה?" button="מצאי מרחב" primary={C.purple} accent={C.amber} />
    </Sequence>
  </AbsoluteFill>
); };

// ── 11. PractitionerJoinShort ─────────────────────────────────
export const PractitionerJoinShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="מדי בוקר." line2="מרחב אחר." sub="גמישות היא הכוח האמיתי." primary={C.mint} accent={C.teal} />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <PillScene heading="בכל עיר. בכל בוקר." pills={CITIES} primary={C.mint} accent={C.teal} />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <TextScene emoji="🌐" line1="ישראל פתוחה" line2="בשבילך." line2Color={C.gold2}
        body="חפשי לפי עיר, שעה וסוג מרחב — ורשמי." primary={C.mint} accent={C.teal} />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מצטרפת?" button="הצטרפי חינם" primary={C.mint} accent={C.teal} />
    </Sequence>
  </AbsoluteFill>
); };
