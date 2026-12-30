/**
 * HostExtraShorts — 5 host/space-owner 15s portrait shorts (1080×1920, 450f)
 */
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { useFonts } from "../components/FontLoader";
import { C, T, HookScene, TextScene, PhoneTextScene, PillScene, CtaScene } from "./ShortTemplate";

const SPACE_TYPES = [
  { label: "🍽️ מסעדה", color: C.coral },
  { label: "🧘 סטודיו", color: C.teal },
  { label: "🏙️ גג", color: C.purple },
  { label: "🌿 גינה", color: C.mint },
  { label: "🍷 יקב", color: C.golden },
  { label: "🖼️ גלריה", color: C.amber },
  { label: "🏡 מושב", color: C.tealBr },
];

const CITIES = [
  { label: "תל אביב", color: C.teal },
  { label: "חיפה", color: C.coral },
  { label: "ירושלים", color: C.purple },
  { label: "נתניה", color: C.mint },
  { label: "הרצליה", color: C.golden },
  { label: "באר שבע", color: C.amber },
];

// ── 12. HostWinShort ──────────────────────────────────────────
export const HostWinShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="שעות שישנו." line2="עכשיו עובדות." sub="הבוקר הפך לנכס." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <TextScene emoji="💡" line1="פעם: חלל ריק." line2="היום: מוזמן ומשלם." line2Color={C.gold2}
        body="מדריכים מחפשים מרחב כמו שלך — בדיוק בשעות שהמקום ריק." />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <PhoneTextScene clipStart={4500} scrollY={40} title="לוח הבקרה שלך." sub="הזמנות, חללים, תשלומים — הכל במקום אחד." />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מתחיל לעבוד?" button="פרסם את החלל — חינם" />
    </Sequence>
  </AbsoluteFill>
); };

// ── 13. HostSimpleShort ───────────────────────────────────────
export const HostSimpleShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="פרסום. ניהול." line2="הכנסה." sub="שלושה צעדים. פלטפורמה אחת." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <TextScene emoji="📋" line1="פרסם תוך 10 דקות." line1Color={C.text}
        body="שם המרחב, תמונות, זמינות ומחיר — ומוכן לקבל הזמנות." />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <PhoneTextScene clipStart={4650} scrollY={30} title="הזמנות מגיעות. אתה מאשר."
        sub="התשלום, האישור, התיאום — הפלטפורמה מנהלת הכל." />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מתחיל?" button="פרסם עכשיו" />
    </Sequence>
  </AbsoluteFill>
); };

// ── 14. HostTypesShort ────────────────────────────────────────
export const HostTypesShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="מסעדה. סטודיו." line2="גג. גינה." sub="כל סוג מרחב מתאים." accent={C.amber} />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <PillScene heading="המרחב שלך פה" pills={SPACE_TYPES} accent={C.amber} />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <TextScene emoji="🤝" line1="אם יש לך מרחב —" line2="יש לנו מדריך." line2Color={C.gold2}
        body="מאות מדריכים מחפשים מרחב כמו שלך — כל בוקר." accent={C.amber} />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="הצטרף?" button="פרסם את המרחב שלך" accent={C.amber} />
    </Sequence>
  </AbsoluteFill>
); };

// ── 15. HostPassiveShort ──────────────────────────────────────
export const HostPassiveShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="המרחב עובד." line2="גם כשאתה לא." sub="מודל פשוט. תוצאה ברורה." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <TextScene emoji="🌙" line1="שבת בלילה." line2="הזמנה לראשון." line2Color={C.gold2}
        body="המדריכים מוצאים אותך — לא להפך. הפלטפורמה עובדת בשבילך." />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <PhoneTextScene clipStart={4650} scrollY={60} title="החלל שלך. הסיפור שלך."
        sub="תמונות, תיאור, מחיר — עורכים ומפרסמים תוך שניות." />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מאפשר?" button="הצטרף עכשיו — חינם" />
    </Sequence>
  </AbsoluteFill>
); };

// ── 16. HostNetworkShort ──────────────────────────────────────
export const HostNetworkShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="150+ מרחבים." line2="ואנחנו מתחילים." sub="הרשת גדלה. ההזדמנות גדלה." accent={C.golden} />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <PillScene heading="בכל עיר בישראל" pills={CITIES} accent={C.golden} />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <TextScene emoji="📡" line1="המדריכים כבר שם." line2="המרחב שלך — בתורו." line2Color={C.gold2}
        body="הצטרף לרשת שגדלה מדי שבוע." accent={C.golden} />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מצטרף לרשת?" button="פרסם עכשיו" accent={C.golden} />
    </Sequence>
  </AbsoluteFill>
); };
