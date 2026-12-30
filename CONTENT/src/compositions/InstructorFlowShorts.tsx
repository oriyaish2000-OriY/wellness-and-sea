/**
 * InstructorFlowShorts — 5 instructor flow shorts using real app recording
 * clip_instructor_flow.mp4 (121s total)
 *
 * SAFE ZONES (no user name/photo visible):
 *   35s=1050f  homepage hero "חללי יוגה על קו הים"
 *   45s=1350f  venue card "יאמאס חוף דור"
 *   55s=1650f  venue details "לה פלמה ביצ' קלאב" + amenities
 *   65s=1950f  booking form + price ₪180/שעה
 *   75s=2250f  time slot picker (07:00-09:00, 08:00-10:00...)
 *   AVOID 82s–108s (2460f–3240f) — user name visible
 *   108s=3240f saved venues page (safe)
 *
 * 1080×1920 · 30fps · 450 frames (15s)
 */
import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { useFonts } from "../components/FontLoader";
import { C, T, HookScene, TextScene, PhoneTextScene, PillScene, CtaScene } from "./ShortTemplate";

const CLIP = "clip_instructor_flow.mp4";

const SPACE_TYPES = [
  { label: "🏖️ חוף הים", color: C.teal },
  { label: "🧘 סטודיו", color: C.coral },
  { label: "🌿 גינה", color: C.mint },
  { label: "🏙️ גג", color: C.purple },
  { label: "🍷 יקב", color: C.golden },
  { label: "🖼️ גלריה", color: C.amber },
];

// ── 1. InstructorDashShort2 ───────────────────────────────────
// Hook: empty dashboard → "הבוקר מחכה. חפשי חלל."
// Scene 1: dashboard overview (25s = 750f)
// Scene 2: homepage hero (35s = 1050f)
export const InstructorDashShort2: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="לוח המדריכה." line2="בוקר חדש." sub="הכל מוכן — רק צריך לחפש חלל." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <PhoneTextScene src={CLIP} clipStart={750} scrollY={20}
        title="לוח הבקרה שלך." sub="הזמנות, חללים ביקורתי, שיעורים קרובים — הכל במקום אחד." />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <PhoneTextScene src={CLIP} clipStart={1050} scrollY={0}
        title="חללי יוגה על קו הים." titleColor={C.tealBr}
        sub="הפלטפורמה מוצאת לך את המקום המושלם לפי תאריך ושעה." />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מתחילה?" button="חפשי חלל עכשיו" />
    </Sequence>
  </AbsoluteFill>
); };

// ── 2. InstructorSearchShort ──────────────────────────────────
// Hook: "מחפשת חלל. מצאת."
// Scene 1: amenity filters on homepage (35s)
// Scene 2: venue card listing (45s)
export const InstructorSearchShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="מחפשת חלל." line2="מצאת." sub="חיפוש לפי עיר, אמנייטיז ושעה — בתוך שניות." accent={C.mint} />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <PhoneTextScene src={CLIP} clipStart={1200} scrollY={60}
        title="סנני לפי מה שמשנה לך." sub="יוגה. פילאטיס. מיזוג. נוף לים. שירותים. — הכל שם."
        accent={C.mint} />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <PhoneTextScene src={CLIP} clipStart={1350} scrollY={30}
        title="קרוב אליך. מחיר ברור." titleColor={C.gold2}
        sub="תמונות, ביקורות, מיקום — לפני שמזמינים." accent={C.mint} />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מחפשת?" button="חפשי חלל — חינם" accent={C.mint} />
    </Sequence>
  </AbsoluteFill>
); };

// ── 3. InstructorVenueShort ───────────────────────────────────
// Hook: "הוא הנכון. ידעת מייד."
// Scene 1: venue details with amenities (55s)
// Scene 2: space types pills
export const InstructorVenueShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="הוא הנכון." line2="ידעת מייד." sub="1000 מ״ר. נוף לים. כל האמנייטיז. ברור." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <PhoneTextScene src={CLIP} clipStart={1650} scrollY={40}
        title="פרטי החלל. הכל שקוף." sub="גודל, מינימום שעות, קיבולת, ואמנייטיז — הכל לפני ההזמנה." />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <PillScene heading="כל סוג חלל. בכל עיר." pills={SPACE_TYPES} />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מוצאת?" button="חפשי עכשיו" />
    </Sequence>
  </AbsoluteFill>
); };

// ── 4. InstructorBookFlowShort ────────────────────────────────
// Hook: "בחרת שעה. הזמנת."
// Scene 1: booking form with price (65s)
// Scene 2: time slot selection (75s)
export const InstructorBookFlowShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="בחרת שעה." line2="הזמנת." sub="תשלום מאובטח. ביטול חינם עד 24 שעות לפני." accent={C.purple} />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <PhoneTextScene src={CLIP} clipStart={1950} scrollY={0}
        title="מחיר ברור. ביטול גמיש." sub="לא חובת עדיין — רק לאחר אישור. ללא הפתעות."
        accent={C.purple} />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <PhoneTextScene src={CLIP} clipStart={2250} scrollY={20}
        title="שעות פנויות. בחרי." titleColor={C.gold2}
        sub="שקיעת ירח. זריחה. בוקר מוקדם — בחרי את הסלוט שמתאים לך."
        accent={C.purple} />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מזמינה?" button="הצטרפי עכשיו" accent={C.purple} />
    </Sequence>
  </AbsoluteFill>
); };

// ── 5. InstructorFlowFullShort ────────────────────────────────
// Hook: "חיפוש. בחירה. הזמנה."
// Scene 1: text — the 3 steps
// Scene 2: venue card → booking form (45s → 65s quick cut)
export const InstructorFlowFullShort: React.FC = () => { useFonts(); return (
  <AbsoluteFill style={{ background: C.bg }}>
    <Sequence from={T.HOOK.from} durationInFrames={T.HOOK.dur}>
      <HookScene line1="חיפוש. בחירה." line2="הזמנה." sub="3 צעדים. פחות מדקה. חלל מוכן." />
    </Sequence>
    <Sequence from={T.S1.from} durationInFrames={T.S1.dur}>
      <TextScene emoji="🗺️" line1="חפשי לפי עיר ושעה." line2Color={C.gold2}
        body="סנני לפי אמנייטיז, גודל וסוג פעילות. תוצאות מיידיות." />
    </Sequence>
    <Sequence from={T.S2.from} durationInFrames={T.S2.dur}>
      <PhoneTextScene src={CLIP} clipStart={1350} scrollY={20}
        title="מצאת? לחצי הזמן." sub="מלאי תאריך ושעה — ואת בפנים. זה כל כך פשוט." />
    </Sequence>
    <Sequence from={T.CTA.from} durationInFrames={T.CTA.dur}>
      <CtaScene headline="מתחילה לחפש?" button="חפשי חלל — חינם" />
    </Sequence>
  </AbsoluteFill>
); };
