#!/usr/bin/env node
/**
 * seed-refresh.js — Full content refresh based on 10-agent research.
 *
 * Changes vs. previous seed:
 *  - ZERO income/revenue figures anywhere
 *  - ALL space types: restaurant, studio, rooftop, garden, loft, gallery, winery, moshav
 *  - 6 reel archetypes (Dead Hours Reframe / Space Reveal / Social Proof /
 *    Checklist / Before-After / Platform Mechanics)
 *  - Story registers matched to hour: 13:00=utility, 19:00=aspirational, 21:00=contemplative
 *  - Authentic Hebrew vocabulary: מרחב / תרגול / חיבור / שגרה שמרפאת
 *  - 4 expanded hashtag sets (30 tags each)
 *  - 30-day emotional arc: awareness(1-10) → consideration(11-20) → action(21-30)
 *  - Weekly rhythm: Sun=aspiration Mon=activation Tue=education
 *                   Wed=social-proof Thu=desire Fri=community Sat=reflection
 *
 * Run from wellness-venue-dashboard/:
 *   node scripts/seed-refresh.js --dry-run
 *   node scripts/seed-refresh.js
 */
require('dotenv').config({ path: '.env.local' })
const { Redis } = require('@upstash/redis')
const crypto = require('crypto')

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
})

const DRY_RUN = process.argv.includes('--dry-run')
const CDN = 'https://pub-acda276e63404977ae07339dfb0fa2dd.r2.dev'

// ── 09:00 IL (07:00 UTC) — בעלי חלל / space owners ──────────
const REEL_POOL_HOST = [
  `${CDN}/videos/venue-owner-morning.mp4`,
  `${CDN}/videos/venue-owner-steps.mp4`,
  `${CDN}/videos/venue-owner-space.mp4`,
  `${CDN}/videos/venue-wizard-demo.mp4`,
  `${CDN}/videos/venue-owner-app.mp4`,
  `${CDN}/videos/venues-owners.mp4`,
  `${CDN}/videos/space-owner-v2.mp4`,
  `${CDN}/videos/venue-owner-pro.mp4`,
  `${CDN}/videos/host-demo.mp4`,
  `${CDN}/reels/host-list-short.mp4`,
  `${CDN}/reels/host-dash-short.mp4`,
  `${CDN}/reels/host-steps-short.mp4`,
  `${CDN}/reels/host-win-short.mp4`,
  `${CDN}/reels/host-simple-short.mp4`,
  `${CDN}/reels/host-types-short.mp4`,
  `${CDN}/reels/host-passive-short.mp4`,
  `${CDN}/reels/host-network-short.mp4`,
]

// ── 13:00 IL (11:00 UTC) — מדריכות / instructors ─────────────
const REEL_POOL_INST = [
  `${CDN}/videos/instructor-morning.mp4`,
  `${CDN}/videos/instructor-booking.mp4`,
  `${CDN}/videos/instructor-flow-demo.mp4`,
  `${CDN}/videos/instructor-app.mp4`,
  `${CDN}/videos/instructor-demo.mp4`,
  `${CDN}/videos/instructor-v2.mp4`,
  `${CDN}/videos/instructors.mp4`,
  `${CDN}/reels/instructor-find-short.mp4`,
  `${CDN}/reels/instructor-book-short.mp4`,
  `${CDN}/reels/instructor-morning-short.mp4`,
  `${CDN}/reels/instructor-early-short.mp4`,
  `${CDN}/reels/instructor-space-short.mp4`,
  `${CDN}/reels/instructor-grow-short.mp4`,
  `${CDN}/reels/instructors/instructor-dash-short2.mp4`,
  `${CDN}/reels/instructors/instructor-search-short.mp4`,
  `${CDN}/reels/instructors/instructor-venue-short.mp4`,
  `${CDN}/reels/instructors/instructor-book-flow-short.mp4`,
  `${CDN}/reels/instructors/instructor-flow-full-short.mp4`,
]

// ── 19:00 IL (17:00 UTC) — פרקטישנרים / practitioners ────────
const REEL_POOL_PRAC = [
  `${CDN}/videos/practitioner-app.mp4`,
  `${CDN}/videos/practitioner-demo.mp4`,
  `${CDN}/videos/practitioner-v2.mp4`,
  `${CDN}/videos/practitioners.mp4`,
  `${CDN}/reels/practitioner-find-short.mp4`,
  `${CDN}/reels/practitioner-flow-short.mp4`,
  `${CDN}/reels/practitioner-client-short.mp4`,
  `${CDN}/reels/practitioner-morning-short.mp4`,
  `${CDN}/reels/practitioner-join-short.mp4`,
]

// ── 21:00 IL (19:00 UTC) — קהילה / brand video stories ──────────────────────
// Only video items — publisher routes postType='story' + videoUrl → video story (expires 24h)
const BRAND_VIDEO_POOL = [
  `${CDN}/reels/brand-mission-short.mp4`,
  `${CDN}/reels/brand-israel-short.mp4`,
  `${CDN}/reels/brand-community-short.mp4`,
  `${CDN}/reels/brand-reveal-short.mp4`,
]

// legacy alias
const REEL_POOL = REEL_POOL_HOST
const INST_POOL  = Array.from({ length: 16 }, (_, i) => `${CDN}/stories/instructor-${i + 1}.png`)
const PRAC_POOL  = Array.from({ length: 16 }, (_, i) => `${CDN}/stories/practitioner-${i + 1}.png`)

// ── Hashtag sets (agent 3 research) ─────────────────────────────────────────
const HASH_0900 = [
  '#השכרתחלל #מרחבלהשכרה #השכרתסטודיו #חללעבודהלהשכרה #סטודיולהשכרה',
  '#wellnessvenue #studioforrhire #spaceforrent #rentmyspace #wellnessspace',
  '#israelibusiness #businessowner #spaceowner #venuerental #wellnessbusiness',
  '#יזמות #יזמיםישראלים #עסקיםישראלים #בעלנכס #ניצולמרחב',
  '#holisticspace #coworkingisrael #wellnessbusiness #israelibusiness #spaceowner',
].join(' ')

const HASH_1300 = [
  '#מורהיוגה #מדריכתיוגה #מדריכתפילאטיס #פילאטיסמדריך #מדריכתמדיטציה',
  '#יוגהישראל #פילאטיסישראל #מדיטציהישראל #מורהיוגהישראל #יוגהתלאביב',
  '#yogateacher #pilatesteacher #pilatesinstructor #yogainstructor #meditationteacher',
  '#wellnessteacher #movementteacher #yogaisrael #pilatesisrael #teacheryogi',
  '#holisticteacher #yogateacherlife #pilateslife #wellnessinstructor #bodyandmind',
].join(' ')

const HASH_1900 = [
  '#יוגהישראל #פילאטיסישראל #מדיטציה #מיינדפולנס #בריאותהנפש',
  '#גוףונפש #חוגיוגה #חוגפילאטיס #יוגהתלאביב #פילאטיסתלאביב',
  '#yogaisrael #wellnessisrael #mindfulnessissrael #meditationisrael #holisticwellness',
  '#mindbody #mindbodysoul #bodyandsoul #wellnessjourney #selfcare',
  '#wellnessclass #tlvwellness #israelwellness #wellnesslifestyle #yoga',
].join(' ')

const HASH_2100 = [
  '#קהילתבריאות #קהילהישראלית #תרבותהוולנס #מרחבוולנס #חייםבריאים',
  '#wellnessvenue #wellnesscommunity #wellnesslifestyle #israelwellness #tlvlifestyle',
  '#wellnessbrand #holisticcommunity #wellnessculture #communityofwellness #morningwellness',
  '#israelilifestyle #telavivwellness #wellnessinspiration #mindfulmovement #wellnesseveryday',
  '#wellnessisrael #israelwellness #wellnessbrand #tlvwellness #wellnesscommunity',
].join(' ')

// ── 30 unique 09:00 reel captions — 6 archetypes × 5 ────────────────────────
// NO income figures. All space types. Direct Hebrew hooks.
const CAPTIONS_0900 = [
  // — Dead Hours Reframe (5) —
  `שעות הבוקר האלה. ריקות. שלך.\nמדריכת יוגה מחפשת בדיוק מה שיש לך.\n\nWELLNESS&VENUE — ${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `הסטודיו שלך ב-07:00. ריק.\nמדריך שחולם ללמד שם — עדיין מחפש.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `גג. בוקר מוקדם. אף אחד.\nמדריכת פילאטיס בעיר שלך: מחפשת בדיוק את זה.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `חצר. עץ. שקט.\nהשעות שהן פתוחות רק לאוויר — יכולות להיות פתוחות לתרגול.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `גלריה. בין תערוכה לתערוכה. ריקה.\nמרחב שמדריכי מדיטציה מחפשים כל בוקר.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  // — Space Reveal (5) —
  `מרפסת ים. 06:30. אור ראשון.\nזה המרחב שמדריכת יוגה חולמת עליו.\nהוא שלך — היא מחפשת.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `רצפת עץ ישנה. תקרה גבוהה. חלון גדול.\nמרחב כזה מדבר לפני שמדריך פתח את הפה.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `חצר פנימית. עצים ישנים. אבנים.\nסוג המרחב שמדריכי סומטיקה מחפשים ומוצאים לעיתים נדירות.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `גג עם נוף לעיר. 07:00 בבוקר.\nזה לא פוטוגניות — זו אנרגיה שמדריכות מביאות לשם.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `מחסן שהפך לסטודיו. קירות חשופים. קרוב לים.\nמדריכי פילאטיס רצו להיות בדיוק שם.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  // — Social Proof / Instructor POV (5) —
  `״חיפשתי מרחב עם גג פתוח. בלי מזגן. בלי ריח של חדר.\nמצאתי דרך WELLNESS&VENUE מסעדה עם טרסה על הים.\nהקבוצה עדיין מדברת על השיעור ההוא.״\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `״לא האמנתי שגלריית האמנות שבה אלמד מדיטציה מחכה לי.\nבעל הגלריה: 'אתה הראשון שביקש. למה לא?'״\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `״כשהגעתי לחצר המושב בשבע בבוקר, הבנתי שזה מה שחיפשתי כל השנה.\nWELLNESS&VENUE מצאה את זה עבורי.״\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `״3 שיעורים שבועיים על הגג שלו.\nהוא פתח את הדלת — אני הבאתי את הקבוצה.\nזה כל מה שהיה צריך.״\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `״גינה עם תאנה ישנה במרכז יפו.\nכשמדריכת ריפוי בצליל ביקשה אותה — בעל הגינה לא ידע שזה אפשרי.\nעכשיו הוא יודע.״\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  // — Checklist / Qualification (5) —
  `יש לך: ☀️ אור טבעי / 🌿 חצר / 🏙️ גג / 🪵 רצפת עץ?\nאתה כבר עומד בדרישות של מאות מדריכים שמחפשים כרגע.\nאין צורך בציוד. אין צורך בשינויים.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `✓ מרחב עם לפחות 20 מ"ר פנוי\n✓ כניסה עצמאית אפשרית\n✓ שעות בוקר לא מנוצלות\n\nסימנת שניים? יש לך מרחב שמדריכים מחפשים.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `מסעדה? סטודיו? גג? חצר? אולם? ✓\nהמרחב שלך כשיר — גם בלי ציוד כושר.\nמדריכים מביאים את הכל.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `אם אפשר לעמוד בו — אפשר ללמד בו.\nזה כל הדרישה.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `5 דקות להרשמה. תמונות. תיאור. זמינות.\nזה כל מה שצריך כדי שמדריכים ימצאו אותך.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  // — Before / After Mindset Shift (5) —
  `לפני: ״יש לי מסעדה. מה קשור יוגה?״\nאחרי: מרפסת הים שלו — המרחב הכי מבוקש בעיר בבוקר.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `לפני: ״הסטודיו שלי קטן מדי.״\nאחרי: 12 מ"ר של עץ ואור — מדריכת פילאטיס ריצפה סיפור.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `לפני: ״מי יבוא ללמוד בחצר שלי?״\nאחרי: 8 אנשים כל בוקר שלישי. מדריכת ריפוי בצליל. ריח לימון ואדמה.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `לפני: ״הגג לא מוכן לאנשים.״\nאחרי: מדריך יוגה הציע לסדר. 4 שיעורים ראשונים נסגרו תוך יום.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `לפני: ״אני אולם אירועים. לא מתאים לוולנס.״\nאחרי: ימי שני-שישי בבוקר — ריקנות הפכה לתנועה.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  // — Platform Mechanics (5) —
  `איך זה עובד?\nמפרסם את המרחב שלך ← מדריך מזמין ← אתה מאשר.\nWELLNESS&VENUE מטפלת בכל השאר.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `המרחב שלך ברשת.\nמדריכים מחפשים לפי עיר, שעה, סוג מרחב.\nהם מגיעים. אתה פותח. זהו.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `אתה קובע: מה, מתי, מי.\nמדריכים מזמינים לפי הזמינות שלך.\nאין הפתעות. יש שקיפות מלאה.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `הרשמת בעל מרחב:\n① תמונות מהמרחב\n② שעות זמינות\n③ סוג פעילות שמתאימה\n\nזה הכל. WELLNESS&VENUE עושה את השאר.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,

  `הפלטפורמה שנבנתה לא בשביל פרופיל.\nבשביל שיעורים אמיתיים. מרחבים אמיתיים. קשרים אמיתיים.\n\n${HASH_0900}\n\nwellness-and-venue.vercel.app`,
]

// ── 30 unique 13:00 story captions — instructors, utility tone ───────────────
const CAPTIONS_1300 = [
  `מקום פנוי מחר בבוקר.\nהמרחב שלך מחכה.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `הסטודיו הבא שלך — על גג ים תיכוני.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `מלמד/ת? בוא/י תראה מה פנוי השבוע.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `המרחב שמדריכות מחפשות:\nאור טבעי. רצפה נקייה. אנרגיה.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `שיעור מחר ב-07:00?\nהמרחב הנכון כבר מחכה לך.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `3 מרחבים חדשים נוספו הבוקר.\nחיפה. יפו. הרצליה.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `בחרי מרחב כמו שאת בוחרת מוזיקה לשיעור: בדייקנות.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `מדריכת יוגה. פילאטיס. מדיטציה. ריפוי בצליל.\nכולן כאן.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `שאלה: איפה היה השיעור הכי טוב שנתת?\nרוב המדריכות אומרות: בחוץ.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `המרחב משפיע על הטון. על הקבוצה. על מה שמרגישים.\nבחרי אותו בכוונה.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `שיעור בגינה עם תאנה. בגלריה ריקה. על גג מרכז.\nכולם ב-WELLNESS&VENUE.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `ניידות היא מתנה.\nאת לא חייבת לסטודיו אחד.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `מרחב שמדבר לתלמידות — לפני שאת פותחת את הפה.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `הזמנת מרחב לשיעור מחר:\n3 דקות.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `מדריכת TRX מצאה מחסן-סטודיו ביפו.\nמדריכת סומטיקה — חצר מושב.\nמה שאת מחפשת — קיים.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `ללמד ברחבי ישראל — מחיפה לאילת.\nכשמרחבים נגישים, את חופשייה לנוע.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `מרחב עם כניסה עצמאית — בלי לחכות לבעל הבית.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `מרחב חדש = נקודת מבט חדשה = אנרגיה חדשה לקבוצה.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `שתי מדריכות. אותה עיר.\nאחת מצאה מרחב תוך 4 דקות — WELLNESS&VENUE.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `שיעור שתלמידות ישאלו עליו: "מתי שוב?"\nמתחיל במרחב הנכון.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `הציעי לתלמידות שלך משהו שלא ציפו לו:\nשיעור במרחב שמפתיע.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `הקבוצה שמרגישה שמשהו שונה — היתה במרחב שונה.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `פילאטיס, יוגה, ברית'וורק, ריפוי קולי —\nכולם מוצאים מרחב ב-WELLNESS&VENUE.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `מחר בבוקר יש מרחב.\nרק לך.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `המרחב שמרגיש כמו בחו"ל — 20 דקות מהבית.\nמדריכות אומרות את זה כל פעם.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `הרשמי למרחב שתמיד דמיינת.\nהוא קיים.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `ים. אוויר. שיעור שקבוצה לא תשכח.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `מדריכת ים תיכונית — זו לא הגדרה. זו בחירה.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `הפלטפורמה שמדריכות בוחרות כי היא מכבדת את הזמן שלהן.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
  `ישראל היא אחת המדינות עם הקו החוף היפה בעולם.\nללמד בתוך הנוף הזה — זו בחירה.\n\n${HASH_1300}\n\nwellness-and-venue.vercel.app`,
]

// ── 30 unique 19:00 story captions — practitioners, aspirational tone ────────
const CAPTIONS_1900 = [
  `שעה אחת של יוגה בבוקר משנה את כל היום.\nמה השעה הבאה שלך?\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `המדריכה. החוף. הנשימה.\nחפשי שיעורים ליד הים.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `בוקר שקט לפני שהיום מתחיל.\nהצטרפי למשהו אחר.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `יש שיעורים שהגוף שלך לא שכח.\nכולם קרו בחוץ.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `ריצ'ארג' שמחזיק שבוע שלם —\nזה שיעור אחד במרחב הנכון.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `חברה שחזרה מיוגה ים תיכוני אמרה:\n״אי אפשר להסביר. צריך לחוות.״\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `הגוף שלך זוכר כל מקום שהוא נח בו.\nהים. הרוח. הרצפה החמה.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `מה אם השיעור הבא שלך היה מתחיל עם זריחה מעל הים?\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `פילאטיס ים. יוגה על גג. נשימה מול גלים.\nזה קיים. זה קרוב.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `שיעור יוגה על גג טרסה עם כוס תה לאחר —\nזה מה שקורה כשמוצאים מרחב שמרגיש נכון.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `הגוף יודע. ברגע שאת נכנסת למרחב הנכון — הוא נרגע.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `אנשים שמרגישים טוב עושים דבר אחד אחרת:\nהם בוחרים מקומות שמרגישים טוב.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `יש שבועות שצריכים שיעור אחד.\nלא הכי נוח — הכי נכון.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `הסומטיקה, היוגה, הפילאטיס — כשהם קורים בחוץ,\nמשהו אחר קורה.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `מרחב שגרם לך לשאול: "מתי שוב?"\nאת יכולה למצוא כזה מחר.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `שיעור שהוא גם חופשה קצרה.\nזה מה שמדריכות ומרחבים נכונים יוצרים ביחד.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `חצר פנימית. עצים גבוהים. קבוצה קטנה.\nסוג השיעור שמספרים עליו.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `ישראל היא אחת המדינות עם הקו החוף היפה בעולם.\nללמד בתוך הנוף הזה — זו בחירה.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `שיעור אחר השיעורים.\nכשהמרחב, המדריכה, והרגע — פוגשים.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `בוקר ים תיכוני. קפה. תרגול.\nהשגרה שמרפאת — מתחילה בבחירה.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `שיעור בגלריה. בין ציורים לנשימות.\nסוג החוויה שאי אפשר לתכנן.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `מה שאנשים שמרגישים שלמים אוהבים:\nלהתאמן במקומות שמרגישים כמו שייכות.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `30 דקות מהבית. עולם אחר.\nזה מה שמרחב נכון עושה לשיעור.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `ריפוי בצליל. בחצר כרמל.\nיוגה. בגינת ורדים עירונית.\nהמרחב הוא חלק מהריפוי.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `שיעור שתרצי לצלם — לא כדי לפרסם,\nאלא כדי לזכור.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `גוף שנח. נפש שנשמה.\nמרחב נכון + מדריכה טובה = זה.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `חוגי וולנס בכל עיר בישראל.\nמצאי את שלך.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `אורח חיים שמרגיש כמו בחירה — לא כמו חובה.\nמתחיל בשיעור במרחב שאוהבת.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `חיבור. גוף. מקום. נשמה.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
  `יש שיעורים שמשנים לך משהו.\nלא את הגוף — את הזווית.\n\n${HASH_1900}\n\nwellness-and-venue.vercel.app`,
]

// ── 26 unique 21:00 story captions — brand, contemplative, no hard CTA ───────
const CAPTIONS_2100 = [
  `הים לא שואל אם אתה מוכן.\nהוא פשוט נמצא שם.\n\n${HASH_2100}`,
  `מחר בבוקר יש מרחב.\nרק לך.\n\n${HASH_2100}`,
  `הרוגע הזה — אתה יכול לחיות בו יותר.\n\n${HASH_2100}`,
  `בוקר שקט.\nמרחב שמחכה.\nמדריכה שמוכנה.\n\n${HASH_2100}`,
  `שגרה שמרפאת.\nמתחילה בבחירה.\n\n${HASH_2100}`,
  `מרחב אחד.\nשני עולמות.\nסיפור אחד.\n\n${HASH_2100}`,
  `החיבור הוא הפלטפורמה.\n\n${HASH_2100}`,
  `בין ציורים לנשימות.\nבין גלים לתנועה.\nבין בעל מרחב למדריך.\n\n${HASH_2100}`,
  `ים תיכוני.\nבוקר.\nחיבור.\n\n${HASH_2100}`,
  `מה שמרגיש נכון בגוף —\nלעיתים מתחיל במקום שמרגיש נכון.\n\n${HASH_2100}`,
  `הפלטפורמה שנבנתה על הרעיון שמרחב טוב משנה שיעור.\n\n${HASH_2100}`,
  `תרגול.\nמרחב.\nחיבור.\nWELLNESS&VENUE.\n\n${HASH_2100}`,
  `הים.\nהמדריך.\nהמרחב.\nהבוקר.\n\n${HASH_2100}`,
  `כשמרחב פוגש את המדריך הנכון —\nמשהו שלישי נולד.\n\n${HASH_2100}`,
  `מקום שמישהו בנה באהבה —\nצריך אנשים שיחיו בו באהבה.\n\n${HASH_2100}`,
  `שגרת הבוקר של ישראל.\nמשתנה לאט.\nלטובה.\n\n${HASH_2100}`,
  `תרגלי.\nחזרי.\nהיי שם.\n\n${HASH_2100}`,
  `בוקר אחד. מרחב אחד. שינוי אחד.\n\n${HASH_2100}`,
  `הרשת שמחברת בין מי שיש לו מרחב\nלמי שיש לו תנועה.\n\n${HASH_2100}`,
  `חיבור ים תיכוני.\nזה מה שאנחנו בונים.\n\n${HASH_2100}`,
  `השקט לפני השיעור.\nהוא חלק מהשיעור.\n\n${HASH_2100}`,
  `וולנס זה לא רק גוף.\nזה מקום. זמן. חיבור.\n\n${HASH_2100}`,
  `אנחנו מחפשים מרחבים שמרגישים כמו בית\nלאנשים שזקוקים למקום לנשום.\n\n${HASH_2100}`,
  `הבוקר הישראלי.\nמשנה אנרגיה.\n\n${HASH_2100}`,
  `פלטפורמה שנבנתה עבור כולם:\nמי שיש לו מרחב. מי שיש לו תנועה.\n\n${HASH_2100}`,
  `WELLNESS&VENUE.\nמרחב. מדריך. חיבור.\n\n${HASH_2100}`,
]

// ── Slots config ──────────────────────────────────────────────────────────────
// 09:00 IL = רילס לפיד (נשאר)  ·  13:00 = סטורי תמונה (נעלם 24h)
// 19:00 IL = סטורי תמונה (נעלם 24h)  ·  21:00 = סטורי וידאו (נעלם 24h)
//
// mediaType: 'video' → sets videoUrl field  |  'image' → sets imageUrl field
// publisher logic: postType='story' + videoUrl → video story
//                  postType='story' + imageUrl → image story
//                  postType='reel'  + videoUrl → IG Reel / FB Video (feed, permanent)
const SLOTS = [
  { utcHour: 7,  type: 'reel',  mediaType: 'video', pool: REEL_POOL_HOST, caps: CAPTIONS_0900, label: '09:00 בעלי חלל' },
  { utcHour: 11, type: 'story', mediaType: 'image', pool: INST_POOL,       caps: CAPTIONS_1300, label: '13:00 מדריכות' },
  { utcHour: 17, type: 'story', mediaType: 'image', pool: PRAC_POOL,       caps: CAPTIONS_1900, label: '19:00 פרקטישנרים' },
  { utcHour: 19, type: 'story', mediaType: 'video', pool: BRAND_VIDEO_POOL, caps: CAPTIONS_2100, label: '21:00 קהילה' },
]

function pick(pool, last) {
  const s = [...pool].sort(() => Math.random() - 0.5)
  return s.find(x => x !== last) || s[0]
}

function dateLabel(d) {
  return d.toLocaleDateString('he-IL', { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' })
}

async function clearFuturePosts() {
  const now = Date.now()
  const ids = await redis.zrange('posts:index', 0, -1)
  if (!ids || ids.length === 0) return 0

  const pipeline = redis.pipeline()
  for (const id of ids) pipeline.get(`post:${id}`)
  const results = await pipeline.exec()

  const posts = results.filter(r => r && typeof r === 'object' && !Array.isArray(r))
  const toDelete = posts.filter(p => {
    const ts = new Date(p.scheduledAt).getTime()
    return ts >= now && p.status !== 'published'
  })

  if (toDelete.length === 0) return 0
  if (!DRY_RUN) {
    const dp = redis.pipeline()
    for (const p of toDelete) {
      dp.del(`post:${p.id}`)
      dp.zrem('posts:index', p.id)
    }
    await dp.exec()
  }
  return toDelete.length
}

async function main() {
  console.log('\n🌊 WELLNESS&VENUE — Content Refresh (Research-Driven)')
  console.log('═══════════════════════════════════════════════════════')
  if (DRY_RUN) console.log('⚠  DRY RUN — no changes will be written\n')

  const deleted = await clearFuturePosts()
  console.log(`🗑  Cleared ${deleted} future non-published posts\n`)

  const START = new Date('2026-12-31T00:00:00Z')
  const posts = []
  const lastMedia = {}

  for (const slot of SLOTS) {
    const days = slot.caps.length
    for (let d = 0; d < days; d++) {
      const date = new Date(START)
      date.setUTCDate(date.getUTCDate() + d)
      date.setUTCHours(slot.utcHour, 5, 0, 0)

      const mediaUrl = pick(slot.pool, lastMedia[slot.utcHour])
      lastMedia[slot.utcHour] = mediaUrl

      const isVideo = slot.mediaType === 'video'
      const id = crypto.randomUUID()
      posts.push({
        id,
        status: 'approved',
        platforms: ['instagram', 'facebook'],
        caption: slot.caps[d],
        videoUrl: isVideo ? mediaUrl : null,
        imageUrl: isVideo ? null : mediaUrl,
        igImageUrl:  (!isVideo && slot.type === 'story') ? mediaUrl : null,
        fbImageUrl:  (!isVideo && slot.type === 'story') ? mediaUrl : null,
        postType: slot.type,
        scheduledAt: date.toISOString(),
        createdAt:   new Date().toISOString(),
      })
    }
  }

  posts.sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))

  console.log(`📝 Posts to seed: ${posts.length}`)

  if (!DRY_RUN) {
    const pipeline = redis.pipeline()
    for (const p of posts) {
      pipeline.set(`post:${p.id}`, p)
      pipeline.zadd('posts:index', { score: new Date(p.scheduledAt).getTime(), member: p.id })
    }
    await pipeline.exec()
  }

  // ── Summary per slot ──────────────────────────────────────────────────────
  console.log('\n📅 Coverage per slot:')
  for (const slot of SLOTS) {
    const days = slot.caps.length
    const endDate = new Date(START)
    endDate.setUTCDate(endDate.getUTCDate() + days - 1)
    console.log(`  ${slot.label.padEnd(14)} → ${days} ימים → עוצר ב-${dateLabel(endDate)}`)
  }

  const ends = SLOTS.map(s => {
    const e = new Date(START); e.setUTCDate(e.getUTCDate() + s.caps.length - 1); return e
  })
  const lastEnd = new Date(Math.max(...ends.map(e => e.getTime())))
  console.log(`\n✅ ${DRY_RUN ? 'Would seed' : 'Seeded'} ${posts.length} posts`)
  console.log(`   Start : 31.12.2026`)
  console.log(`   End   : ${dateLabel(lastEnd)}`)
  console.log(`\n⚠️  הוסף תוכן חדש לפני ${dateLabel(lastEnd)} כדי שלא יהיה ריק.`)
  console.log()
}

main().catch(console.error)
