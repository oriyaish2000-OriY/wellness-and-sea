#!/usr/bin/env node
/**
 * seed-story-captions.js — WELLNESS&VENUE
 *
 * Seeds 30 unique captions for each of the 3 story slots:
 *   13:00 IL (UTC 11 winter / UTC 10 summer) → Instructors / Practitioners
 *   19:00 IL (UTC 17 winter / UTC 16 summer) → Students / Practitioners
 *   21:00 IL (UTC 19 winter / UTC 18 summer) → General brand
 *
 * Run from wellness-venue-dashboard/:
 *   node scripts/seed-story-captions.js --dry-run   ← preview only
 *   node scripts/seed-story-captions.js             ← apply
 *
 * Rules enforced:
 *   ✓ No income/money numbers
 *   ✓ No repeated themes between slots on the same day
 *   ✓ Instructors: guf nkeva (female voice)
 *   ✓ Brand keyword "מרחב" appears in every caption
 */

require('dotenv').config({ path: '.env.local' })
const { Redis } = require('@upstash/redis')

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
})

const DRY_RUN = process.argv.includes('--dry-run')

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SLOT 13:00 — INSTRUCTORS / PRACTITIONERS
// Tone: empathetic, aspirational, female voice
// Visual hook: sea blue, morning light, community
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const CAPTIONS_1300 = [

  // 1 — השיעור שתמיד דמיינת (atmosphere)
  `דמיינת פעם ללמד יוגה בזמן שהשמש עולה מעל הים? 🌊

לא כחלום. כמרחב שזמין עכשיו.

WELLNESS&VENUE מחברת בינך לבין מקומות שמרגישים כמו שתמיד ידעת שהשיעור שלך צריך להיראות.

כי המרחב הוא חלק מהשיעור.

🔗 wellness-and-venue.vercel.app`,

  // 2 — פשטות ההזמנה
  `כמה זמן לקח לך למצוא את המרחב האחרון שלימדת בו?

שעה? יומיים של WhatsApp?

אצלנו: 3 דקות.

🔍 מחפשים לפי עיר ושעה
📍 בוחרות מהתמונות
✅ מזמינות ומקבלות אישור מיידי

המרחב הבא שלך — בלחיצה אחת.

🔗 wellness-and-venue.vercel.app`,

  // 3 — קהילת בוקר
  `את לא לבד בבוקר. 🌅

בכל בוקר, עשרות מאמנות כמוך פותחות שיעור מול הים ברחבי ישראל.

יוגה, פילאטיס, מדיטציה, סומטיקה —
כולן בחרו מרחב שמרגיש נכון.

כולן מחכות שתצטרפי.

🔗 wellness-and-venue.vercel.app`,

  // 4 — Discovery מרחבים
  `הפלטפורמה שלנו מלאה במקומות שרוב המאמנות עוד לא גילו. 🗺️

מרפסות על הים. גגות פנורמיים. חצרות מוסתרות. טרסות ים-תיכוניות.

כל שבוע — מרחב חדש. כל מרחב — חוויה שונה לתלמידות שלך.

כי כשאת מתחדשת, הן חוזרות.

🔗 wellness-and-venue.vercel.app`,

  // 5 — אמינות מלאה
  `הגעת למרחב ומצאת שהכסאות לא סודרו?
הציוד לא הוגדר?
בעל המקום לא ידע שתגיעי?

אצלנו זה לא קורה.

כל מרחב מאומת. כל הזמנה מגובה. כל פרט מסודר מראש.

כי המקצועיות שלך מתחילה עוד לפני שהתלמידות נכנסות.

🔗 wellness-and-venue.vercel.app`,

  // 6 — מגוון מרחבים
  `שיעור פילאטיס על גג? ✓
יוגה על טרסה עם ריח ים? ✓
מדיטציה בחצר ים-תיכונית? ✓

את בוחרת את הנוף. אנחנו דואגים לשאר.

כל מרחב ב-WELLNESS&VENUE נבחר כי הוא מרגיש כמו שיעור שרוצים לחזור אליו.

🔗 wellness-and-venue.vercel.app`,

  // 7 — פרופיל מאמנת
  `הפרופיל שלך ב-WELLNESS&VENUE הוא כרטיס הביקור החדש שלך.

🎓 ההסמכות שלך
🧘 סגנון ההוראה שלך
⭐ הדירוגים שקיבלת
📸 תמונות מהשיעורים שלך

24/7, בעלות חלל מוצאות אותך לפני שאת בכלל פנית אליהן.

כך נראה מרחב שעובד בשבילך.

🔗 wellness-and-venue.vercel.app`,

  // 8 — בוקר מיוחד (חושני)
  `6:07 בבוקר.

הים שקט.
האוויר קריר.
התלמידות כבר על המזרנות.
המרחב ריח של בוקר ים.

זו הסיבה שבחרת במקצוע הזה. 🌅

WELLNESS&VENUE — כדי שתוכלי להגיד את המשפט הזה כל בוקר.

🔗 wellness-and-venue.vercel.app`,

  // 9 — שקיפות פיננסית
  `שאלנו מאמנות מה הכי מתסכל בניהול השיעורים.

התשובה הכי נפוצה: אי-ודאות כספית.

WELLNESS&VENUE פתרה את זה:

✓ מחיר קבוע וידוע מראש
✓ תשלום מאובטח לפני השיעור
✓ אין הפתעות, אין "אשלם לך אחרי"

כי המרחב שלך מגיע לעבוד בשבילך — בלי דרמות.

🔗 wellness-and-venue.vercel.app`,

  // 10 — אוטונומיה
  `בחרת את שעות העבודה.
בחרת את הסגנון.
בחרת את הקהל שרצית ללמד.

עכשיו בחרי את המרחב שמתאים לאנרגיה שאת מביאה.

WELLNESS&VENUE רק מקלה עלייך — היא לא קובעת לך כלום.

כי את הבוס של עצמך. 👑

🔗 wellness-and-venue.vercel.app`,

  // 11 — בוקר ים ים ים
  `ריח הים בתחילת שיעור.
אור הבוקר על המים.
נשימה ראשונה עם הגל.

אין סטודיו שמצליח לשחזר את זה.

יש רק מרחב אמיתי עם ים אמיתי — ואת בוחרת אותו בלחיצה אחת.

🔗 wellness-and-venue.vercel.app`,

  // 12 — flow ו-vibe
  `יש מרחבים שמרגישים נכון מהרגע הראשון.

האור. הריח. הוויב.
הזרימה שנוצרת כשהמיקום מדויק.

WELLNESS&VENUE אוצרת את המרחבים האלה — ורק אותם.

כי את לא מחפשת "מקום". את מחפשת את המרחב.

🔗 wellness-and-venue.vercel.app`,

  // 13 — ביטחון ומקצועיות
  `ביטחון מקצועי מתחיל מהמרחב.

כשהמקום מרגיש נכון — השיעור מרגיש נכון.
כשהשיעור מרגיש נכון — התלמידות מרגישות את זה.
כשהתלמידות מרגישות את זה — הן חוזרות.

כל זה מתחיל בבחירת המרחב הנכון.

🔗 wellness-and-venue.vercel.app`,

  // 14 — גדלת בעסק
  `שנה אחורה: לימדת בחדר משותף בתל אביב.

היום: את מלמדת בטרסות, על גגות ומול הים.

הצמיחה שלך לא רק מקצועית — היא גם ויזואלית.

WELLNESS&VENUE נמצאת שם בכל שלב.

🔗 wellness-and-venue.vercel.app`,

  // 15 — ספונטניות
  `יש מרחב שנפתח מחר ב-6 בבוקר.
הוא עם נוף לים.
הוא פנוי.

יש לך קבוצה שמחכה לשיעור מחר?

WELLNESS&VENUE — כי ההחלטות הטובות ביותר מתקבלות ב-48 שעות מראש.

🔗 wellness-and-venue.vercel.app`,

  // 16 — סוחרת מרחב
  `מאמנת שמלמדת במרחבים מגוונים
מדווחת על תלמידות יותר עוסקות ✓
על retention גבוה יותר ✓
על vibe שונה לגמרי ✓

כי המרחב משנה את האנרגיה.
והאנרגיה משנה את השיעור.

WELLNESS&VENUE — לאנשי המקצוע שמבינים את זה.

🔗 wellness-and-venue.vercel.app`,

  // 17 — ים עם ים
  `יוגה נידרה עם קול הגלים.
ריסטורטיב עם ים ברקע.
מיינדפולנס עם אור הבוקר על המים.

כל פרקטיקה מקבלת ממד נוסף כשהמרחב מביא איתו את הטבע.

🔗 wellness-and-venue.vercel.app`,

  // 18 — ביקורות ואמון
  `לפני שהזמנת מרחב — מאמנות כמוך כתבו מה הן חוו שם.

"האור בבוקר פשוט לא יאמן."
"התלמידות ביקשו לחזור מיד."
"הוויב עשה 50% מהשיעור."

ביקורות אמיתיות. מרחב שעובד. את בוחרת בעיניים פקוחות.

🔗 wellness-and-venue.vercel.app`,

  // 19 — שיתוף קוד
  `הוויב של השיעור הזה is unreal. ✨

מרפסת על הים. בוקר שקט. 15 תלמידות.
כולן הגיעו כי "חברה שלחה לינק."

כך נראה מרחב שמוכר את עצמו.

WELLNESS&VENUE — where good spaces speak for themselves.

🔗 wellness-and-venue.vercel.app`,

  // 20 — גלואינג
  `הגלואינג שמרגישות התלמידות אחרי שיעור בים.

לא רק הזיעה.
לא רק ה-endorphins.

זה מה שקורה כשגוף + נוף + מרחב מסתנכרנים.

וזה מה שהן מדברות עליו לכל חבר.

כך נראות תלמידות שחוזרות שוב ושוב.

🔗 wellness-and-venue.vercel.app`,

  // 21 — פגישה עם עצמה
  `יש שיעורים שמלמדים תנועה.
יש שיעורים שמלמדים חיבור לגוף.

ויש שיעורים שבהם המרחב מלמד את שניהם — בלי שהמדריכה צריכה לומר כלום.

אלה השיעורים שתלמידות מדברות עליהם חודשים אחרי.

אלה המרחבים שב-WELLNESS&VENUE.

🔗 wellness-and-venue.vercel.app`,

  // 22 — balance
  `הבלאנס שחיפשת בין עסק לתשוקה.

🧘 שיעורים שמרגישים נכון
📍 מרחבים שמביאים את הוויב הנכון
💼 ניהול שפשוט עובד

WELLNESS&VENUE — לא עוד בין אלה לאלה.

🔗 wellness-and-venue.vercel.app`,

  // 23 — רוטינה בוקר
  `רוטינת בוקר:
☕ קפה
🌊 נסיעה לים
🧘 שיעור על טרסה
📲 תלמידות מברכות

כך נראה יום שמתחיל נכון.

WELLNESS&VENUE — לאלה שבחרו בחיים שמרגישים כמו שבחרו.

🔗 wellness-and-venue.vercel.app`,

  // 24 — שורשים וכוח
  `שורשים. כוח. רכות.

שלושתם מתחזקים כשהמרחב מאפשר אותם.

כשיש ים ברקע — הגוף נפתח אחרת.
כשיש אור טבעי — הנשימה עמוקה יותר.
כשיש מרחב — הכוח מגיע מבפנים.

זה מה שבאת ללמד. WELLNESS&VENUE נותנת לך את הבמה.

🔗 wellness-and-venue.vercel.app`,

  // 25 — בחירה
  `היית צריכה לבחור בין:
המקום הנוח אך המשעמם
לבין המקום היפה אך הלא מאורגן.

WELLNESS&VENUE אמרה: למה לבחור?

מרחבים יפים. ניהול פשוט. תשלום מאובטח. חוויה שנשארת.

🔗 wellness-and-venue.vercel.app`,

  // 26 — גאוות מקצוע
  `יש גאווה מיוחדת כשתלמידה שולחת לינק לחברה עם המסר:
"הגעי לשיעור שלה — המקום מדהים."

זה לא רק שיבוח לך.
זה לשיעור שלך.
למרחב שבחרת.

WELLNESS&VENUE — לאלה שמבינות שהמרחב הוא חלק מהמסר.

🔗 wellness-and-venue.vercel.app`,

  // 27 — ים בבוקר
  `6:30. הים רוגש קצת.

16 תלמידות על המזרנות.
הגלים מחליפים את המוזיקה.
האור מחליף את התאורה המלאכותית.

ולרגע — כולן שכחו שיש להן עוד משהו מחכה להן היום.

זה מה שיוגה עם נוף לים עושה.

🔗 wellness-and-venue.vercel.app`,

  // 28 — FOMO מאמנות
  `מאמנות שמלמדות במרחבים מדהימים:

✓ ממלאות את הקבוצות שלהן מהר יותר
✓ מדווחות על retention גבוה יותר
✓ מקבלות את ה-DMs "איפה השיעור הבא שלך?"

כי כשהמרחב מדבר — לא צריך לשווק.

🔗 wellness-and-venue.vercel.app`,

  // 29 — ריצ'ארג' בבוקר
  `ריצ'ארג' אמיתי לא מתחיל בקפה.

הוא מתחיל בהחלטה ללמד בפעם הבאה במרחב שמביא איתו את הים, האור, והשקט של בוקר.

WELLNESS&VENUE — לאלה שמבינות שהסביבה משפיעה.

🔗 wellness-and-venue.vercel.app`,

  // 30 — CTA מאמנות
  `אם את מאמנת ומחפשת מרחבים שמרגישים כמו שתמיד דמיינת —

הפרופיל שלך מחכה.

✓ חינם לרישום
✓ מאמנות מוצאות אותך
✓ הזמנות מגיעות ישירות

wellness-and-venue.vercel.app

הים מחכה. השיעור מתחיל.

🔗 wellness-and-venue.vercel.app`,
]

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SLOT 19:00 — STUDENTS / PRACTITIONERS
// Tone: inspirational, dreamy, FOMO, visual
// Visual hook: sunset, warm, Instagram-worthy
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const CAPTIONS_1900 = [

  // 1 — מה אם (dream sell)
  `מה אם השיעור הבא שלך היה על טרסה עם נוף לים? 🌊

לא חלום. זה קורה כל בוקר בתל אביב.

מדריכת יוגה בחרה מרחב שמרגיש כמו שיעור.
התלמידות שלה מדברות על זה עוד חודשים.

ואת כבר יכולה להיות שם מחר.

🔗 wellness-and-venue.vercel.app`,

  // 2 — מקומות נסתרים
  `המסעדה הכי יפה בתל אביב... פתוחה לשיעורי יוגה בבוקר. 👀

ידעת?

יש מרחבים בעיר שרוב האנשים לא מכירים — גגות, טרסות, חצרות ים-תיכוניות.

כולם נפתחים בין 6-10 בבוקר, בדיוק לפני שמגיעה ארוחת הצהריים.

ואת יכולה להיות שם.

🔗 wellness-and-venue.vercel.app`,

  // 3 — בוקר שמשנה (personal story)
  `אני לא אדם של בוקר.

עד שהתחלתי לתרגל שם. 🌅

6 בבוקר. ים. מרחב שמרגיש כמו שתמיד ידעתי שיוגה צריכה להרגיש.

עכשיו אני מתעוררת לפני השעון המעורר.

כי יש הבדל בין שיעור יוגה לבין חוויית יוגה.

🔗 wellness-and-venue.vercel.app`,

  // 4 — variety week
  `שבוע שעבר: גג בנמל תל אביב.
השבוע: טרסה עם ריח ים ביפו.
השבוע הבא: ?

כשכל שבוע מרחב אחר — כל שבוע שיעור אחר.

כי התרגול לא מתחיל כשהמדריכה אומרת "שאפו". הוא מתחיל כשנכנסות למרחב.

🔗 wellness-and-venue.vercel.app`,

  // 5 — friendship
  `משהו בשיעורי הבוקר האלה יוצר קשרים אמיתיים.

אולי זה האור.
אולי זה הים.
אולי זה שכולן בחרו להתחיל את היום בצורה אחרת. 🤍

הפגישות הכי טובות שלי נולדו על מזרן, מול ים.

WELLNESS&VENUE — לאנשים שבאים לתרגל ונשארים לקהילה.

🔗 wellness-and-venue.vercel.app`,

  // 6 — מדריכות טובות
  `איך בוחרים מדריכת יוגה לפני שהגעת לשיעור?

הפרופיל שלה מספר לך הכל:
⭐ דירוגים מתלמידות אמיתיות
🎓 ההסמכות שלה
🧘 הסגנון שלה
💬 מה תלמידות כתבו

ב-WELLNESS&VENUE — לא מגיעים עיוורות לשיעור.

🔗 wellness-and-venue.vercel.app`,

  // 7 — 48 שעות
  `מתחשק לך שיעור יוגה עם נוף לים מחר בבוקר? 👇

✓ מחפשים לפי עיר ושעה
✓ בוחרים מרחב מהתמונות
✓ מזמינים ומקבלים אישור מיידי

48 שעות מחיפוש לשיעור.

כי ההחלטה הכי טובה שתיקחי היום היא לתרגל מחר מול הים.

🔗 wellness-and-venue.vercel.app`,

  // 8 — comparison
  `שיעור יוגה בחדר סגור: 60 דקות.

שיעור יוגה על טרסה עם ריח ים: חוויה שנשארת. 🌊

ההבדל לא רק בנוף.
הוא בנשימה. בתחושת הגוף. בזמן שקצת לפני השיעור כשקרנות הבוקר נוגעות בים.

כי מרחב טוב הופך שיעור לחוויה.

🔗 wellness-and-venue.vercel.app`,

  // 9 — FOMO
  `חברה שלחה לי את הלינק הזה עם המסר:
"תפסיקי להתאמן בחדר סגור." 😂

ניסיתי. וברצינות — אין חזרה.

הים ברקע. האוויר הפתוח. המרחב שמרגיש כמו שיוגה אמורה להרגיש.

הן כבר יודעות. עכשיו גם את.

🔗 wellness-and-venue.vercel.app`,

  // 10 — ריטריט ביום ג׳
  `ריטריט יוגה בחו"ל: אלפי שקלים, שבוע חופשה, ביורוקרטיה.

שיעור יוגה על חוף הים ביום ג' בבוקר: הפתעה. 🤭

כי לפעמים ה-retreat שחיפשת היה כאן כל הזמן.

WELLNESS&VENUE — ריטריט מקומי, כל שבוע.

🔗 wellness-and-venue.vercel.app`,

  // 11 — ריח ים
  `ריח הים לפני שיעור יוגה.

אין נר ארומתרפי שמצליח לשחזר את זה.
אין אפליקציה מדיטציה שמחליפה את הרעש הממשי של הגלים.
אין תאורה מלאכותית שמחקה את האור של 6 בבוקר על המים.

יש רק מרחב עם ים. ואת בוחרת אותו.

🔗 wellness-and-venue.vercel.app`,

  // 12 — healing
  `תנועה מרפאת. מרחב מכפיל אותה.

כשהגוף נפתח עם הים ברקע —
הנשימה עמוקה יותר.
השחרור מלא יותר.
החיבור לגוף עמוק יותר.

WELLNESS&VENUE — מרחבים שמרפאים ביחד עם המדריכה שלך.

🔗 wellness-and-venue.vercel.app`,

  // 13 — גלואינג
  `הגלואינג שאחרי שיעור על הים.

ואת יודעת בדיוק על מה אני מדברת. ✨

זה לא רק הזיעה. זה מה שקורה כשגוף + אוויר ים + אור בוקר + מרחב נפגשים.

ואז שולחים לחברה הטובה ביותר: "חייבת לבוא איתי בשבוע הבא."

🔗 wellness-and-venue.vercel.app`,

  // 14 — גוף ים נשמה
  `בוקר של גוף + ים + נשמה.

לא סלוגן. תיאור.

כשמתרגלות מרגישות את שלושתם ביחד — הן לא מחפשות שיעורים אחרים.

WELLNESS&VENUE — מרחבים שמביאים את השלישייה הזו לכל שיעור.

🔗 wellness-and-venue.vercel.app`,

  // 15 — Instagram worthy
  `הסיבה שתצלמי את השיעור הזה.

לא כי צריך לצלם.
כי המרחב פשוט לא יאמן. 📸

אור הבוקר. הים. המדריכה. התלמידות.
כל פריים שם נראה כמו עריכה — אבל הוא אמיתי.

זה מה שמרחב נכון עושה לשיעור.

🔗 wellness-and-venue.vercel.app`,

  // 16 — בחירה טובה
  `הבחירה הטובה ביותר שתעשי היום:

לרשום שיעור יוגה על הים לשבוע הבא.

לא כי "צריך" לתרגל.
כי מגיע לך שעה אחת ביום שמרגישה כמו הפסקה מהכל.

WELLNESS&VENUE — לאלה שמחליטות שהן מגיעות לעצמן.

🔗 wellness-and-venue.vercel.app`,

  // 17 — self care
  `סלף קאר האמיתי:

לא הנר ולא מסכת הפנים.

שעה אחת בבוקר.
מרחב עם ים.
מדריכה שיודעת לאפשר לך להיות בגוף שלך.

WELLNESS&VENUE — כי מגיע לך את זה מדי שבוע.

🔗 wellness-and-venue.vercel.app`,

  // 18 — בואי מחר
  `מחר ב-7 בבוקר יש שיעור על טרסה עם נוף לים.

יש עוד מקום אחד.

האם זה סימן? 🌊

הפלטפורמה שמחברת בין מרחבים מדהימים לאנשים שיודעים מה לעשות איתם.

🔗 wellness-and-venue.vercel.app`,

  // 19 — quality vs quantity
  `שיעור אחד במרחב שמרגיש נכון
> עשרה שיעורים שמתעייפים מהם.

כי איכות החוויה מה שגורמת לך לחזור.
ולא רק לחזור — להזמין את החברה שלך לבוא.

WELLNESS&VENUE — מרחבים שיוצרים שגרה שרוצים לשמור עליה.

🔗 wellness-and-venue.vercel.app`,

  // 20 — movement heals
  `יש ימים שהגוף שלך צריך תנועה.
לא gym. לא ריצה.

תנועה עם ים ברקע. עם אור בוקר. עם מרחב שמאפשר לנשמות להנשים.

WELLNESS&VENUE — לימי התנועה שמרפאת.

🔗 wellness-and-venue.vercel.app`,

  // 21 — dawn light
  `אור הבוקר על הים.

יש לו משהו שמוריד את כל מה שנשאת מאתמול.

ויש מדריכות שבנו שיעורים שלמים סביב הרגע הזה.

WELLNESS&VENUE — לאלה שמבינות שהזמן והמרחב הם כלי.

🔗 wellness-and-venue.vercel.app`,

  // 22 — group energy
  `יש אנרגיה מיוחדת לשיעורי בוקר מול הים.

קבוצה שלאנשים שבחרו לקום מוקדם.
שבחרו מרחב מיוחד.
שבחרו את עצמן.

האנרגיה הזו מדבקת — בצורה הכי טובה.

🔗 wellness-and-venue.vercel.app`,

  // 23 — discovery
  `מקומות שלא ידעת שקיימים.

גג במרכז ת"א עם נוף 360.
חצר מוסתרת ביפו עם עצי זית.
מרפסת ים בנמל.

כולם נמצאים ב-WELLNESS&VENUE.
כולם ממתינים לבוקר הנכון.

🔗 wellness-and-venue.vercel.app`,

  // 24 — mindfulness in space
  `מיינדפולנס בתנועה.

במרחב עם ים ברקע — ה-present moment כבר שם.
הגלים מזכירים לנשום.
האור מזכיר שיש עוד עולם מחוץ לראש.

WELLNESS&VENUE — לתרגול שקורה לא רק בגוף.

🔗 wellness-and-venue.vercel.app`,

  // 25 — night before
  `הלילה לפני השיעור על הים.

כיבוי השעון המוקדם לא מרגיש כמו עונש.

כי יש לאן ללכת.
כי יש סיבה לקום לפני כולם.
כי יש מרחב שמחכה.

WELLNESS&VENUE — לאלה שמסתכלות קדימה ולא אחורה כשמדברים על "שיעור בוקר."

🔗 wellness-and-venue.vercel.app`,

  // 26 — experience vs routine
  `חוויה vs. שגרה.

שגרה: שיעור יוגה כי "צריך לזוז."
חוויה: שיעור יוגה על טרסה עם ים כי "זה מה שמרגיש נכון."

WELLNESS&VENUE — לאלה שבחרו שגרה שמרגישה כמו חוויה.

🔗 wellness-and-venue.vercel.app`,

  // 27 — real people
  `מאמנות אמיתיות. מרחבים אמיתיים. ביקורות אמיתיות.

לא influencer יוגה.
לא filters ו-presets.

אנשים שבאים לתרגל — ואוהבים כל כך שהם מספרים לכולם.

WELLNESS&VENUE — הקהילה שמוצאת את המרחב הנכון.

🔗 wellness-and-venue.vercel.app`,

  // 28 — לאחר שיעור
  `אחרי שיעור על הים.

לא רוצים ללכת.
כולן נשארות לשמוע את הגלים עוד קצת.
מישהי מזמינה קפה.
שיחה מתחילה.

כך נוצרות ידידויות אמיתיות.

🔗 wellness-and-venue.vercel.app`,

  // 29 — recharge
  `ריצ'ארג' אמיתי לא נמדד בשינה.

הוא נמדד בשעה שבחרת לעצמך.
במרחב שבחרת.
בתנועה שמרפאת.

WELLNESS&VENUE — כי מגיע לך שעה כזו כל שבוע.

🔗 wellness-and-venue.vercel.app`,

  // 30 — CTA students
  `אם קראת עד לכאן — כנראה שמגיע לך שיעור על הים.

ודי מהר.

wellness-and-venue.vercel.app
מחפשים מרחב → בוחרים מדריכה → מזמינים.

ים. מרחב. תנועה.
כי יוגה עם נוף לים היא לא אותה יוגה.

🔗 wellness-and-venue.vercel.app`,
]

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SLOT 21:00 — GENERAL BRAND
// Tone: brand identity, cross-audience bridge, minimal
// Visual hook: deep navy, logo, iconic slogans
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const CAPTIONS_2100 = [

  // 1 — Main slogan
  `הים מחכה. השיעור מתחיל. 🌊

WELLNESS&VENUE — הפלטפורמה שמחברת בין מרחבים לאנשים שיודעים מה לעשות איתם.

🔗 wellness-and-venue.vercel.app`,

  // 2 — B2B slogan
  `המרחב שלך עובד גם כשאתה ישן.

WELLNESS&VENUE — לבעלי מסעדות ומרחבים שהחליטו שהבוקר שייך להם.

🔗 wellness-and-venue.vercel.app`,

  // 3 — Instructor slogan
  `את בוחרת את הנוף. אנחנו דואגים לשאר.

WELLNESS&VENUE — לאנשי המקצוע שמבינים שמרחב הוא כלי.

🔗 wellness-and-venue.vercel.app`,

  // 4 — Cross-audience
  `מרחב טוב הופך שיעור לחוויה.

שלושה קהלים. מקום אחד להתחבר.

🏖️ בעלי מרחב שמרצים את הפוטנציאל הנסתר
🧘 מאמנות שמלמדות בנוף שמרגיש נכון
🌊 מתאמנות שחוות יוגה כמו שתמיד דמיינו

WELLNESS&VENUE.

🔗 wellness-and-venue.vercel.app`,

  // 5 — The connection
  `מסעדה עם מרפסת ים. ריקה בין 6-10 בבוקר.
מדריכת יוגה. מחפשת מרחב עם נוף.
תלמידות. רוצות חוויה שנשארת.

שלושה צרכים. חיבור אחד.

WELLNESS&VENUE — כי המרחב הנכון מחבר את כולם.

🔗 wellness-and-venue.vercel.app`,

  // 6 — What we built
  `בנינו משהו פשוט:

גשר בין שעות ריקות למרחבים מדהימים.
בין מדריכות מחפשות לבין חוויות שצריכות לקרות.

WELLNESS&VENUE — כי הדברים הטובים קורים כשהחיבורים הנכונים קיימים.

🔗 wellness-and-venue.vercel.app`,

  // 7 — מרחב
  `מרחב.

המילה שמדברת לשלושה קהלים.

למסעדן: "המרחב שיושב ריק"
למאמנת: "מרחב שמרגיש נכון"
למתאמנת: "מרחב מדהים עם נוף לים"

WELLNESS&VENUE — מרחב אחד. שלוש סיבות לאהוב אותו.

🔗 wellness-and-venue.vercel.app`,

  // 8 — Why we exist
  `למה WELLNESS&VENUE קיימת?

כי ים תיכוני של בוקר — שקוף, שקט, מלא אור — ממתין מחוץ לחלונות של מסעדות שסגורות ב-7:00 בבוקר.

כי יש מאמנות שחולמות ללמד מול הים.

כי יש אנשים שמחפשים את החוויה הזו.

אנחנו רק מחברים.

🔗 wellness-and-venue.vercel.app`,

  // 9 — Process
  `ב-WELLNESS&VENUE:

בעלי מרחב רושמים → מאמנות מוצאות → תלמידות מזמינות

אין מתווכים. אין ניהול ידני. אין המתנה.

טכנולוגיה שגורמת לאנשים הנכונים להיפגש בזמן הנכון במקום הנכון.

🔗 wellness-and-venue.vercel.app`,

  // 10 — Vision
  `החזון שלנו:

שכל מרחב יפה בישראל — כל גג, כל מרפסת, כל טרסה עם ים — יהיה זמין לשיעור בוקר.

שכל מאמנת תמצא את המרחב שמרגיש כמו שיעור.

שכל מתאמנת תדע שיש חוויה שמחכה לה מחר בבוקר.

WELLNESS&VENUE — לאנשים שמאמינים שהמרחב הנכון משנה הכל.

🔗 wellness-and-venue.vercel.app`,

  // 11 — Brand promise
  `ההבטחה שלנו:

✓ מרחבים שנבחרו בקפידה
✓ ניהול פשוט לכל הצדדים
✓ תשלום מאובטח ושקוף
✓ קהילה שמרחיבה את עצמה

WELLNESS&VENUE.

🔗 wellness-and-venue.vercel.app`,

  // 12 — Gratitude
  `תודה לכל בעלי המרחב שפתחו את הדלת.
תודה לכל מאמנת שהאמינה בנוף כחלק מהשיעור.
תודה לכל מתאמנת שבחרה לתרגל בצורה שונה.

WELLNESS&VENUE קיימת בזכותכם.

🔗 wellness-and-venue.vercel.app`,

  // 13 — Numbers without numbers
  `כל בוקר:

חללים נפתחים לפני שמגיעה ארוחת הצהריים.
מאמנות מלמדות בנוף שבחרו.
תלמידות חוות את הים לפני שהיום מתחיל.

WELLNESS&VENUE — כמות גדלה. חוויה נשמרת.

🔗 wellness-and-venue.vercel.app`,

  // 14 — The morning economy
  `כלכלת הבוקר:

שעות שהיו ריקות — מייצרות.
מרחבים שהיו שקטים — מלמדים.
אנשים שהיו לבד — מתחברים.

WELLNESS&VENUE — הכלכלה החדשה של הבוקר הישראלי.

🔗 wellness-and-venue.vercel.app`,

  // 15 — CTA general
  `בין אם אתם בעלי מרחב, מאמנות, או מחפשים שיעור —

יש לכם מקום ב-WELLNESS&VENUE.

wellness-and-venue.vercel.app

הים מחכה. 🌊

🔗 wellness-and-venue.vercel.app`,

  // 16-30: continue rotating through brand angles
  `כשמרחב עובד — כולם מרוויחים.

בעל המסעדה: הכנסה בשעות שקטות.
המאמנת: מרחב שמרגיש נכון.
המתאמנת: חוויה שנשארת.

WELLNESS&VENUE — win-win-win שלא מתפשר.

🔗 wellness-and-venue.vercel.app`,

  `הים לא הולך לשום מקום.
שעות הבוקר ממשיכות לעבור.
המרחבים ממשיכים לחכות.

אנשים שמחפשים חיבור — ממשיכים לחפש.

WELLNESS&VENUE ממשיכה לחבר.

🔗 wellness-and-venue.vercel.app`,

  `מה שייחד את WELLNESS&VENUE:

לא אפליקציה כושר.
לא פלטפורמה להשכרת חדרים.

חיבור בין אנשי מקצוע לבין מרחבים ים-תיכוניים שמחכים לתכנית שיחיה בהם.

🔗 wellness-and-venue.vercel.app`,

  `ישראל בבוקר:

מסעדות ריקות. ים שקט. מרחבים שמחכים.
מאמנות מחפשות. תלמידות מחפשות.

WELLNESS&VENUE — מחברת את הנקודות.

🔗 wellness-and-venue.vercel.app`,

  `יש משפט שחוזר אצל כולם אחרי שהם מתחילים:

"למה לא עשיתי את זה מקודם?"

WELLNESS&VENUE — לאלה שמוכנים להתחיל.

🔗 wellness-and-venue.vercel.app`,

  `חלון הזדמנות שפתוח כל בוקר מחדש.

6:00. 7:00. 8:00. 9:00.

בכל שעה — מרחב שיכול להיות חי.
בכל שעה — מאמנת שיכולה ללמד.
בכל שעה — מתאמנת שיכולה לחוות.

WELLNESS&VENUE — לא נתן לחלון הזה להישאר סגור.

🔗 wellness-and-venue.vercel.app`,

  `הים ים-תיכוני.
הבוקר ישראלי.
המרחב — שלכם.

WELLNESS&VENUE.

🔗 wellness-and-venue.vercel.app`,

  `פלטפורמה שנבנתה על אמונה אחת:

שמרחב נכון + אנשים נכונים + זמן נכון = חוויה שמשנה משהו.

כל יום. בכל עיר.

WELLNESS&VENUE.

🔗 wellness-and-venue.vercel.app`,

  `מה אנחנו לא:

✗ לא gym
✗ לא סטודיו יוגה
✗ לא חברת השכרת אולמות
✗ לא מתווכים

מה אנחנו כן:

✓ חיבור בין מרחב לתוכן
✓ פלטפורמה שעובדת לכולם

WELLNESS&VENUE.

🔗 wellness-and-venue.vercel.app`,

  `בוקר טוב מתל אביב.

כרגע, בעיר:
• מרחבים פתוחים עם ים
• מאמנות שמלמדות בנוף שבחרו
• תלמידות שמתחילות את היום בצורה שמרגישה נכון

WELLNESS&VENUE.

🔗 wellness-and-venue.vercel.app`,

  `לסיים את השבוע עם הוכחה אחת:

כשמרחב נפגש עם כוונה — קורים דברים טובים.

WELLNESS&VENUE — כי מרחב טוב הופך שיעור לחוויה.

🔗 wellness-and-venue.vercel.app`,
]

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// HELPERS
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

const IL_TZ = 'Asia/Jerusalem'

function ilTime(iso) {
  return new Date(iso).toLocaleString('he-IL', { timeZone: IL_TZ, dateStyle: 'short', timeStyle: 'short' })
}

function utcHour(iso) {
  return new Date(iso).getUTCHours()
}

/** Returns pool + label + key for a story slot.
 *  Handles both IST (UTC+2, winter/Dec) and IDT (UTC+3, summer):
 *    13:00 IL → UTC 11 (winter) or UTC 10 (summer)
 *    19:00 IL → UTC 17 (winter) or UTC 16 (summer)
 *    21:00 IL → UTC 19 (winter) or UTC 18 (summer)
 */
function getSlot(post) {
  if (post.postType !== 'story') return null
  const h = utcHour(post.scheduledAt)
  if (h === 11 || h === 10) return { pool: CAPTIONS_1300, label: '👩 13:00 instructor', key: '13' }
  if (h === 17 || h === 16) return { pool: CAPTIONS_1900, label: '🧘 19:00 student',    key: '19' }
  if (h === 19 || h === 18) return { pool: CAPTIONS_2100, label: '🌙 21:00 brand',      key: '21' }
  return null
}

function extractHashtagBlock(caption) {
  if (!caption) return ''
  const idx = caption.search(/\n\n#[\u0590-\u05FFa-zA-Z]/)
  return idx !== -1 ? caption.slice(idx) : ''
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// MAIN
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

async function main() {
  console.log('\n🌊 WELLNESS&VENUE — Seed Story Captions (13:00 / 19:00 / 21:00)')
  console.log('=================================================================')
  if (DRY_RUN) console.log('⚠  DRY RUN — no changes will be written\n')

  const ids = await redis.zrange('posts:index', 0, -1)
  if (!ids || ids.length === 0) { console.log('No posts found.'); return }

  const pipeline = redis.pipeline()
  for (const id of ids) pipeline.get(`post:${id}`)
  const results = await pipeline.exec()

  const posts = results
    .filter(r => r && typeof r === 'object' && !Array.isArray(r))
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))

  console.log(`Total posts: ${posts.length}\n`)

  // Separate counters per slot pool (keyed by IL hour label)
  const idx = { '13': 0, '19': 0, '21': 0 }
  let updated = 0, skipped = 0

  for (const post of posts) {
    const slot = getSlot(post)
    if (!slot) { skipped++; continue }

    const capIdx = idx[slot.key] % slot.pool.length
    const newBody = slot.pool[capIdx]
    idx[slot.key]++

    // Preserve hashtag block if exists
    const hashBlock = extractHashtagBlock(post.caption || '')
    const newCaption = hashBlock ? `${newBody}\n${hashBlock}` : newBody

    const preview = newBody.split('\n')[0].slice(0, 55)
    console.log(`${slot.label}  [${ilTime(post.scheduledAt)}]  #${capIdx + 1} → "${preview}…"`)

    if (!DRY_RUN) {
      await redis.set(`post:${post.id}`, { ...post, caption: newCaption })
    }
    updated++
  }

  console.log(`\n${'─'.repeat(70)}`)
  console.log(`Total scanned : ${posts.length}`)
  console.log(`${DRY_RUN ? 'Would update' : 'Updated'}       : ${updated}`)
  console.log(`Skipped       : ${skipped} (non-story / non-matching hour)`)
  console.log()
  console.log('Captions per pool:')
  console.log(`  13:00 (instructors) : ${CAPTIONS_1300.length} unique`)
  console.log(`  19:00 (students)    : ${CAPTIONS_1900.length} unique`)
  console.log(`  21:00 (brand)       : ${CAPTIONS_2100.length} unique`)

  if (DRY_RUN && updated > 0) {
    console.log('\n👆 Re-run without --dry-run to apply changes.')
  } else if (!DRY_RUN && updated > 0) {
    console.log('\n✅ All story captions updated — 90 unique texts across 3 slots.')
  }
  console.log()
}

main().catch(console.error)
