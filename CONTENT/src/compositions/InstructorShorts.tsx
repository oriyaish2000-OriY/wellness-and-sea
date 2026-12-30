/**
 * InstructorShorts — 6 instructor-focused 15s portrait shorts (1080×1920, 450f)
 */
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { useFonts } from "../components/FontLoader";
import { C, T, HookScene, TextScene, PhoneTextScene, PillScene, CtaScene } from "./ShortTemplate";

const SPACE_TYPES = [
  { label: "🏖️ חוף הים", color: C.teal },
  { label: "🧘 סטודיו", color: C.coral },
  { label: "🌿 גינה", color: C.mint },
  { label: "🏙️ גג", color: C.purple },
  { label: "🍷 יקב", color: C.golden },
  { label: "🖼️ גלריה", color: C.tealBr },
  { label: "🏡 מושב", color: C.amber },
];

const DISCIPLINES = [
  { label: "🧘 יוגה", color: C.teal },
  { label: "🏋️ פילאטיס", color: C.coral },
  { label: "🌙 מדיטציה", color: C.purple },
  { label: "💃 ריקוד", color: C.amber },
  { label: "🌿 ריפוי", color: C.mint },
  { label: "🏃 אימון", color: C.golden },
];

// ── 1. InstructorFindShort ────────────────────────────────────
export const InstructorFindShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="החלל הנכון." line2="עכשיו קיים." sub="מאות מרחבים פנויים בבוקר — בכל ישראל." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <PillScene heading="בחר את הסוג שלך" pills={SPACE_TYPES} />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <PhoneTextScene clipStart={0} scrollY={30} title="הזמנה ב-3 קליקים." sub="בוחר תאריך, שעה ומקום — ואתה בפנים." />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מחפש מרחב?" button="חפש עכשיו — חינם" />
    </Sequence>
  </AbsoluteFill>
); };

// ── 2. InstructorBookShort ────────────────────────────────────
export const InstructorBookShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="3 קליקים." line2="ואתה בפנים." sub="מחפשים, בוחרים, מזמינים. פשוט." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <TextScene emoji="🔍" line1="חפש. בחר. הזמן." line1Color={C.text}
        body="בוחרים מרחב, שעה ותאריך — בתוך דקה. ללא שיחות, ללא המתנה." />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <PhoneTextScene clipStart={0} title="הזמנה מאושרת." sub="אישור למייל מיידי. הכתובת ברורה. אתה מוכן." />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מתחיל עכשיו?" button="הצטרף חינם" />
    </Sequence>
  </AbsoluteFill>
); };

// ── 3. InstructorMorningShort ─────────────────────────────────
export const InstructorMorningShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="5:30." line2="הסטודיו שלך." sub="הבוקר הכי טוב מתחיל עם תרגול נכון." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <TextScene emoji="☀️" line1="השמש עולה." line2="הכיתה מתמלאת." line2Color={C.gold2}
        body="מדריכים שמצאו מרחב — לא מחפשים יותר." />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <TextScene emoji="🌊" line1="מרחב שמדבר" line2="בשפה שלך." line1Color={C.tealBr}
        body="סטודיו, גן, גג, חוף — בחר את האווירה שמתאימה לשיעור שלך." />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מוצא מרחב?" button="חפש עכשיו" />
    </Sequence>
  </AbsoluteFill>
); };

// ── 4. InstructorEarlyShort ───────────────────────────────────
export const InstructorEarlyShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="הכיתה מלאה." line2="המקום חסר." sub="הבעיה אמיתית. הפתרון קיים." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <TextScene emoji="🔎" line1="30 תלמידים." line2="0 מרחב." line2Color={C.coral}
        body="WELLNESS&VENUE מחברת אותך למרחב שמוכן לשיעור שלך — כל בוקר." />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <TextScene emoji="✅" line1="מרחב נמצא." line2="שיעור נחלם." line2Color={C.gold2}
        body="קריירה גדלה כשיש לה מקום לשגשג." />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מפסיק לחפש?" button="מצא מרחב עכשיו" />
    </Sequence>
  </AbsoluteFill>
); };

// ── 5. InstructorSpaceShort ───────────────────────────────────
export const InstructorSpaceShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="30 מדריכים." line2="מחפשים עכשיו." sub="הפלטפורמה שמחברת בין מרחב לתנועה." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <PillScene heading="המקצוע שלך. המרחב שלו." pills={DISCIPLINES} accent={C.purple} />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <PhoneTextScene clipStart={1200} scrollY={50} title="חלל שמתאים לשיעור שלך."
        sub="מסנן לפי עיר, שעה, גודל וסוג מרחב." accent={C.purple} />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מצטרף?" button="הצטרף עכשיו" accent={C.purple} />
    </Sequence>
  </AbsoluteFill>
); };

// ── 6. InstructorGrowShort ────────────────────────────────────
export const InstructorGrowShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="הקריירה שלך." line2="עכשיו יש לה מקום." sub="המרחב הנכון משנה הכל." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <TextScene emoji="🌱" line1="מדריכים שמצאו מרחב" line2="ב-WELLNESS&VENUE" line2Color={C.gold2}
        body="מצאו תלמידים חדשים, חסכו זמן, בנו שגרה שעובדת." />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <TextScene emoji="🏆" line1="אתה. המרחב." line2="הפגישה שמשנה." line2Color={C.tealBr}
        body="מדריכים מצליחים לא מחפשים מרחב — הם כבר שם." />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מתחיל לגדול?" button="הצטרף עכשיו — חינם" />
    </Sequence>
  </AbsoluteFill>
); };
