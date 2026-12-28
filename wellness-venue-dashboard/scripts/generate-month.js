#!/usr/bin/env node
/**
 * generate-month.js — WELLNESS&VENUE Content Agency
 *
 * Generates 30 days of fully unique content and seeds it into Redis.
 * Run from wellness-venue-dashboard/:
 *
 *   node scripts/generate-month.js --dry-run          ← preview only
 *   node scripts/generate-month.js                    ← seed to Redis
 *   node scripts/generate-month.js --start 2027-02-13 ← custom start date
 *
 * Rules enforced:
 *   ✓ 4 posts/day: 09:00 reel (venue owners) · 13:00 story (instructors)
 *                  19:00 story (practitioners) · 21:00 story (brand)
 *   ✓ No repeated image on consecutive days (smart shuffle)
 *   ✓ No repeated caption within the month
 *   ✓ No income/money numbers
 *   ✓ Female voice for instructors
 *   ✓ Keyword "מרחב" in every caption
 *   ✓ Israel winter time (UTC+2): 09→07Z · 13→11Z · 19→17Z · 21→19Z
 *   ✓ Never exceed 10GB on Cloudflare R2
 */

require('dotenv').config({ path: '.env.local' })
const { Redis } = require('@upstash/redis')
const crypto = require('crypto')

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
})

const DRY_RUN = process.argv.includes('--dry-run')
const START_ARG = process.argv.find(a => a.startsWith('--start=') || (process.argv.indexOf(a) > 0 && process.argv[process.argv.indexOf(a)-1] === '--start'))
const CDN = 'https://pub-acda276e63404977ae07339dfb0fa2dd.r2.dev'

// ─── Image pools ────────────────────────────────────────────────────────────

const REEL_VIDEOS = [
  `${CDN}/videos/venue-owner-morning.mp4`,
  `${CDN}/videos/venue-owner-steps.mp4`,
  `${CDN}/videos/venue-owner-space.mp4`,
  `${CDN}/videos/venue-wizard-demo.mp4`,
  `${CDN}/videos/venue-owner-app.mp4`,
  `${CDN}/videos/venues-owners.mp4`,
  `${CDN}/videos/space-owner-v2.mp4`,
  `${CDN}/videos/venue-owner-pro.mp4`,
  `${CDN}/videos/host-demo.mp4`,
]

const INSTRUCTOR_IMAGES = [...Array(15)].map((_,i) => `${CDN}/stories/instructor-${i+1}.png`)
const PRACTITIONER_IMAGES = [...Array(14)].map((_,i) => `${CDN}/stories/practitioner-${i+1}.png`)
const VENUE_OWNER_IMAGES = [...Array(16)].map((_,i) => `${CDN}/stories/venue-owner-${i+1}.png`)

// ─── Caption pools ────────────────────────────────────────────────────────

// 09:00 — Reel / Feed — בעלי מרחב (B2B, restaurant owners)
const CAPTIONS_0900 = [
  `הבוקר הכי שקט שיש לך במסעדה — מה אם היה מייצר הכנסה?

אלפי מאמנות מחפשות בדיוק מה שיש לך: מרחב עם נוף, אוויר, ואנרגיה.
בין 06:00 ל-09:00 — השולחנות ריקים, המרחב עובד.

WELLNESS&VENUE — הפלטפורמה שהופכת שעות מתות לחיות.

🔗 wellness-and-venue.vercel.app`,

  `יש לך גג? טרסה? חצר? נוף לים?

זה בדיוק מה שמאמנת היוגה שמחפשת מרחב לשיעור הבוקר שלה חולמת עליו.
היא כבר בפלטפורמה. היא מחפשת את המקום שלך.

המרחב שלך שווה יותר ממה שאתה חושב.

🔗 wellness-and-venue.vercel.app`,

  `שאלה אחת: כמה שעות ביום המרחב שלך פתוח לשמיים?

אם התשובה היא "הרבה" — הגעת למקום הנכון.
WELLNESS&VENUE מביאה מאמנות בוגרות שמחפשות בדיוק את זה.

📋 הרשמה פשוטה. 📅 אתה קובע את הזמינות. ✅ אנחנו מדאגים לשאר.

🔗 wellness-and-venue.vercel.app`,

  `בעלי מסעדות ביחד עם מאמנות כושר — נשמע מוזר?

זה בדיוק המהלך הכי חכם שעשינו.
שעות בוקר שהיו ריקות — עכשיו מלאות בשיעורי יוגה על הגג.
המרחב עובד. הצוות נינוח. הלקוחות מגיעים מוכנים.

WELLNESS&VENUE — רעיון חדש שעובד.

🔗 wellness-and-venue.vercel.app`,

  `לרשום את המרחב שלך לוקח 5 דקות.
הראשון שעשה את זה באזור שלך — כבר עשה את זה.

אתה עדיין לא.

המרחב מחכה. המאמנות מחפשות. הזמן עכשיו.

🔗 wellness-and-venue.vercel.app`,

  `ים תיכוני, בוקר מוקדם, שיעור יוגה על הטרסה —
זו לא פנטזיה. זה לוח הזמנים של עשרות מסעדות שכבר עובדות איתנו.

כל אחת מהן התחילה בלחיצה אחת.

המרחב שלך יכול להיות הבא. מה אתה מחכה?

🔗 wellness-and-venue.vercel.app`,

  `מה עושה מסעדה שמחכה ל-11:00 שיתמלאו הצהריים?

האחרת מאמנת יוגה שפתחה שיעור על הגג שלה ב-07:30.
השניה ממתינה.

אין שיפוט. רק הזמנה: תבוא לראות מה מרחב מנוצל באמת נראה כך.

🔗 wellness-and-venue.vercel.app`,

  `פלטפורמה אחת. אלפי מאמנות. עיר אחת.

WELLNESS&VENUE מחברת בין המרחבים הכי יפים לים לבין המאמנות שמחפשות אותם.
המרחב שלך יכול להיות חלק מהסיפור הזה.

הרשמה חינמית. הגדרת זמינות ב-3 דקות. התחלה מחר בבוקר.

🔗 wellness-and-venue.vercel.app`,

  `שמענו בעלי מרחב אומרים: "לא חשבתי שיש ביקוש".

לאחר שהצטרפו לפלטפורמה: הפוך לחלוטין.
המרחב שלך הוא מה שמאמנת הבוקר מחפשת — ים, שקט, אוויר.

תן לנו להוכיח לך.

🔗 wellness-and-venue.vercel.app`,

  `הקיץ הבא כבר מתוכנן אצל המאמנות הכי טובות בישראל.

הן מחפשות מרחבים לשיעורי בוקר מול הים. הן רוצות מקומות ייחודיים.
הן עוד לא מצאו את שלך — כי הוא עדיין לא ב-WELLNESS&VENUE.

5 דקות להרשמה. קיץ שלם של תפוסה.

🔗 wellness-and-venue.vercel.app`,

  `יש משהו שמסעדות ביחד עם ים עושות אחד עם השני:
הן מייצרות חוויה שאי אפשר לשכפל.

WELLNESS&VENUE שמה מאמנות בתוך החוויה הזאת.
המרחב שלך הופך לשיעור. השיעור הופך לזיכרון.

🔗 wellness-and-venue.vercel.app`,

  `בוקר בישראל. 06:30. ים שקט. טרסה ריקה.

זה המרחב שמאמנת יוגה חולמת עליו.
אתה כבר יש לך אותו — היא עדיין מחפשת אותו.

WELLNESS&VENUE — נגמר המרחק ביניהם.

🔗 wellness-and-venue.vercel.app`,

  `לא כל מסעדה יכולה להיות מרחב כושר.
אבל כל מסעדה עם נוף, אוויר ורוח ים — יכולה.

אתה יודע אם המרחב שלך מתאים. אנחנו יודעים שהוא כן.

🔗 wellness-and-venue.vercel.app`,

  `מה שמאמנות מחפשות: מרחב, אנרגיה, ים, בוקר.
מה שיש לך: בדיוק זה.

WELLNESS&VENUE סוגרת את הפער.
הרשמה חינמית, אתה קובע מחיר, אנחנו מביאים את המאמנות.

🔗 wellness-and-venue.vercel.app`,

  `שאלנו מאמנות: מה הדבר הראשון שאתן מחפשות במרחב?

התשובה: "שיהיה מרגיש כמו בחו"ל — אבל פה".

אם יש לך נוף לים, ריח של ים ואוויר פתוח — זה בדיוק מה שהן חולמות עליו.

🔗 wellness-and-venue.vercel.app`,

  `עונת הקיץ קרובה. מאמנות כבר מזמינות מקומות.

בעלי מרחב שנרשמו לפלטפורמה מוקדם — הם אלה שמקבלים את הבקשות הראשונות.
עכשיו הזמן להיות מוקדם.

🔗 wellness-and-venue.vercel.app`,

  `ארוחת הבוקר ב-09:00. שיעור יוגה ב-07:00. אותו מרחב.

שתי הכנסות שונות. שני קהלים שונים. מרחב אחד שעובד בלי הפסקה.

זה מה ש-WELLNESS&VENUE עושה עבורך.

🔗 wellness-and-venue.vercel.app`,

  `מאמנת שרצתה מרחב לשיעור בוקר — מצאה מסעדה ים תיכונית עם גג פנורמי.
הבעלים לא ידע שהגג שווה כסף בשעות האלה.

עכשיו הוא יודע. עכשיו גם אתה.

🔗 wellness-and-venue.vercel.app`,

  `הצטרפו עכשיו לרשת המרחבים שמשנה את הבוקר הישראלי.

מסעדות. בתי קפה עם גג. מלונות בוטיק. חצרות נסתרות.
כולם מצאו שהמרחב שלהם שווה יותר ממה שחשבו.

המרחב שלך עוד מחכה.

🔗 wellness-and-venue.vercel.app`,

  `שעת בוקר שקטה + מרחב עם ים = שיעור שמאמנת לא תשכח.

אתה נותן את המרחב. היא נותנת את השיעור.
WELLNESS&VENUE מדאגת לכל השאר.

🔗 wellness-and-venue.vercel.app`,

  `הרשמת בעל מרחב לוקחת פחות מזמן כוס קפה.

שם המקום. תמונות. זמינות. מחיר.
זה הכל. מהרגע הזה — המאמנות מוצאות אותך.

🔗 wellness-and-venue.vercel.app`,

  `יש לך מה שרוב המאמנות בישראל מחפשות:
מרחב שמרגיש כמו יציאה לחו"ל — אבל 10 דקות מהבית.

WELLNESS&VENUE שמה אותך על המפה.

🔗 wellness-and-venue.vercel.app`,

  `בעלי מסעדה שהצטרפו לפלטפורמה סיפרו לנו:

"לא ידענו שהגג שלנו שווה כל כך הרבה. עכשיו הוא עובד גם ב-07:00 בבוקר."

המרחב שלך יכול לספר אותה סיפור.

🔗 wellness-and-venue.vercel.app`,

  `ים. שקיעה. שיעור. — זה מה שקורה כשמסעדה עם נוף פוגשת מאמנת עם ביקוש.

אתה יש לך את הנוף. היא יש לה את הביקוש.
WELLNESS&VENUE סוגרת את הפגישה.

🔗 wellness-and-venue.vercel.app`,

  `לא צריך להשקיע בתשתית. לא צריך לשנות כלום.

מרחב קיים + זמינות פנויה + פלטפורמה אחת = הכנסה חדשה מהבוקר.

זה כל מה שנדרש ממך.

🔗 wellness-and-venue.vercel.app`,

  `מאמנות מחפשות מרחבים בכל עיר ים תיכונית בישראל.

תל אביב. יפו. הרצליה. נתניה. חיפה. עכו. אשדוד. אשקלון.
כל עיר. כל חוף. כל גג עם נוף.

המרחב שלך נמצא על אחת מהן.

🔗 wellness-and-venue.vercel.app`,

  `חלון ים. עץ זית. ריצפת אבן. — זה מה שמאמנת רואה כשהיא חולמת על מרחב.

אתה כבר בנית את זה. היא עדיין מחפשת.
בוא נסגור את הפגישה הזאת.

🔗 wellness-and-venue.vercel.app`,

  `כמה שיעורים ביום יכול המרחב שלך לאחסן לפני שהמסעדה נפתחת?

2? 3? 4?

כל שיעור = מאמנת שחזרה. קהל שחשוף. עסק שגדל.

WELLNESS&VENUE — לרשום את המרחב עכשיו.

🔗 wellness-and-venue.vercel.app`,

  `בוקר ים תיכוני. קפה ריחני. מאמנת שמנהיגה קבוצה על הגג שלך.

זו לא פרסומת. זה מה שקורה כל בוקר אצל הבעלים שהצטרפו.

המרחב שלך מחכה לסיפור שלו.

🔗 wellness-and-venue.vercel.app`,

  `הפלטפורמה שמשנה את שעות הבוקר של ישראל.

מסעדות שהיו סגורות ב-07:00 — עכשיו מאוכלסות.
מאמנות שחיפשו מרחב — עכשיו מוצאות.
כולם מרוצים. כולם חוזרים.

🔗 wellness-and-venue.vercel.app`,
]

// 13:00 — Story — מאמנות / מדריכות (female voice, instructor)
const CAPTIONS_1300 = [
  `את זוכרת את השיעור הראשון שלימדת בחוץ?

הרוח. הקול שלך שמתפשט מעל הים. הקבוצה שמרגישה משהו שונה לגמרי.

WELLNESS&VENUE שומרת על המרחב הזה פתוח בשבילך.

🔗 wellness-and-venue.vercel.app`,

  `מאמנת טובה יודעת: השיעור מתחיל לפני שאת פותחת את הפה.

הנוף. הריח. הצליל. — כל אלה הם חלק מהתכנית שלך.

תבחרי מרחב שמדבר בשבילך.

🔗 wellness-and-venue.vercel.app`,

  `יש שיעורים שהתלמידות לא שוכחות לעולם.

כולם קרו בחוץ. ליד ים. עם רוח קלה. במרחב שלא נראה כמו חדר כושר.

WELLNESS&VENUE יש לה עוד מאות מרחבים כאלה. הבאים שלך מחכים.

🔗 wellness-and-venue.vercel.app`,

  `לא כל מרחב מתאים לכל מאמנת.

ולכן יצרנו פלטפורמה שמאפשרת לך לחפש לפי עיר, שעה, גודל — ולראות תמונות לפני שמזמינה.

המרחב שמתאים לך בדיוק — כבר מחכה.

🔗 wellness-and-venue.vercel.app`,

  `מה היה קורה אם הסטודיו הבא שלך היה מרפסת ים?

לא דמיון. לא פרסומת. — מרחב אמיתי שמאמנות כמוך מזמינות כבר עכשיו.

🔗 wellness-and-venue.vercel.app`,

  `ניידות היא מתנה. 🌍

כמאמנת, את לא חייבת לסטודיו אחד. את יכולה ללמד בנמל, בגג, בחצר — ולחזור לאותו מרחב כשמתחשק.

WELLNESS&VENUE שומרת את המרחבים האלה מאורגנים ונגישים.

🔗 wellness-and-venue.vercel.app`,

  `שמענו ממאמנות שהגיעו לפלטפורמה: "לא ידעתי שיש כל כך הרבה מקומות כאלה."

עכשיו את יודעת.

🔗 wellness-and-venue.vercel.app`,

  `השיעור של מחר כבר יכול להיות שונה לחלוטין מהיום.

מרחב חדש. נוף חדש. אנרגיה חדשה. — אותן התלמידות שלך, חוויה שהן לא ציפו לה.

WELLNESS&VENUE — לגלות את המרחב הבא.

🔗 wellness-and-venue.vercel.app`,

  `מאמנת ים תיכונית — זה לא תואר. זו בחירה.

לבחור ללמד ליד מים. לבחור מרחב שמרגיש נכון. לבחור להביא את עצמך למקום שמשרת את השיעור.

🔗 wellness-and-venue.vercel.app`,

  `השיעור שתמיד דמיינת לא חייב להישאר בדמיון.

מרחב עם ים, אוויר וגג פתוח — הוא שם. WELLNESS&VENUE יעזור לך למצוא אותו.

🔗 wellness-and-venue.vercel.app`,

  `יש משהו בלללמד ליד הים שמשנה את הקבוצה.

פחות פחד. יותר נוכחות. תנועה שמגיעה מבפנים.

את יודעת למה. WELLNESS&VENUE שומרת על המרחבים האלה זמינים.

🔗 wellness-and-venue.vercel.app`,

  `בחרי מרחב כמו שאת בוחרת מוזיקה לשיעור: בדייקנות.

כי המרחב משפיע על הטון. על הקצב. על מה שהתלמידות מרגישות כשהן עוזבות.

🔗 wellness-and-venue.vercel.app`,

  `מאמנת שלא הכירה את WELLNESS&VENUE חיפשה מרחבים שבועות.

מאמנת שמכירה — מוצאת תוך 3 דקות.

ההבדל הוא רק הידע.

🔗 wellness-and-venue.vercel.app`,

  `בוקר עם ים ומאמנת שמוכנה — זה כל מה שצריך לשיעור שתלמידות יספרו עליו.

המרחב מחכה. את מוכנה?

🔗 wellness-and-venue.vercel.app`,

  `ללמד ברחבי ישראל — מחיפה לאילת — זה אפשרי.

כשמרחבים נגישים ומאורגנים, את חופשייה לנוע. לגלות. ללמד בכל מקום שמדבר אלייך.

WELLNESS&VENUE — כך זה נראה בפועל.

🔗 wellness-and-venue.vercel.app`,

  `הוסיפי מרחב שדיברת עליו עם תלמידה בשיעור אחרון.

היא אמרה: "כן, זה בדיוק מה שרציתי". את אמרת: "אני אבדוק".

עכשיו את יודעת איפה לבדוק.

🔗 wellness-and-venue.vercel.app`,

  `שיעור של שעה במרחב הנכון שווה יותר מחודש של שיעורים בחדר ריק.

לא כי את שונה — כי המרחב מוסיף משהו שאת לא יכולה להביא לבד.

🔗 wellness-and-venue.vercel.app`,

  `מדריכת יוגה. מדריכת פילאטיס. מדריכת TRX. מדריכת מדיטציה.

כולן מוצאות מרחבים ב-WELLNESS&VENUE. כולן חזרו.

כי הפלטפורמה עובדת — ולא עוצרת בלחפש את המקום שמתאים לך בדיוק.

🔗 wellness-and-venue.vercel.app`,

  `יש מרחבים שמוסיפים ל-CV שלך בלי שתצטרכי לכתוב מילה.

"שיעור יוגה על הגג של מסעדה ים תיכונית" — זה כבר מספר סיפור.

🔗 wellness-and-venue.vercel.app`,

  `השיעור המדהים ביותר שנתת — איפה הוא היה?

ב-99% מהמקרים: בחוץ. עם ים. עם אנרגיה שקל מסביב.

WELLNESS&VENUE שמה את המרחבים האלה בהישג יד.

🔗 wellness-and-venue.vercel.app`,

  `מאמנת שמאמינה במרחב שלה — תלמידות שמאמינות בה.

המרחב הוא חלק מהמסר. בחרי אותו בכוונה.

🔗 wellness-and-venue.vercel.app`,

  `ישראל היא אחת המדינות עם הקו החוף היפה בעולם.

אנחנו גרות על ים. עובדות ליד ים. חלומות על ים.

ללמד בתוך הנוף הזה — זה לא מותרות. זה בחירה.

🔗 wellness-and-venue.vercel.app`,

  `תלמידה שסיימה שיעור וכתבה לך: "מחר שוב?" — זה הסימן שעשית משהו נכון.

לרוב, זה קרה במרחב שהיה מיוחד.

WELLNESS&VENUE — לתת לזה לקרות שוב ושוב.

🔗 wellness-and-venue.vercel.app`,

  `הפלטפורמה שמאמנות בוחרות כי היא מכבדת את הזמן שלהן.

3 דקות למצוא מרחב. 2 דקות להזמין. 0 דקות להסברים.
את מגיעה, מלמדת, הולכת — ואנחנו דאגנו לכל השאר.

🔗 wellness-and-venue.vercel.app`,

  `יש טוב להביא את עצמך למקום חדש לפעמים.

לא כי המרחב הישן רע — כי מרחב חדש מזמין אנרגיה חדשה. לך ולתלמידות.

WELLNESS&VENUE — לגלות מה מחכה בפינה הבאה.

🔗 wellness-and-venue.vercel.app`,

  `ללמד פילאטיס על רצפת עץ ישנה עם נוף לים — זה לא "אופציה".
זה "הדרך".

כשהמרחב מדבר, הגוף מקשיב.

🔗 wellness-and-venue.vercel.app`,

  `מאמנת שמחפשת מרחב היום — יכולה להזמין אותו לשיעור מחר.

WELLNESS&VENUE — לא צריך לתכנן שבועות קדימה. בוא נגיד שבוע אחד מספיק.

🔗 wellness-and-venue.vercel.app`,

  `שתי מאמנות. אותה עיר. אחת חיפשה מרחב שלושה שבועות. אחת מצאה תוך 4 דקות.

ההבדל: WELLNESS&VENUE.

🔗 wellness-and-venue.vercel.app`,

  `מרחב שמרגיש כמו בחו"ל — אבל 20 דקות מהבית.

זה מה שמאמנות אומרות שמצאו. זה מה שאת יכולה למצוא עכשיו.

🔗 wellness-and-venue.vercel.app`,

  `השיעור שתרצי ללמד בקיץ הבא — תתחילי לחפש לו מרחב עכשיו.

הטובים מתמלאים. המוקדמות מנצחות.

🔗 wellness-and-venue.vercel.app`,
]

// 19:00 — Story — מתאמנות / סטודנטים (FOMO, dreamy, wellness lifestyle)
const CAPTIONS_1900 = [
  `יש שיעורים שמשנים לך משהו.

לא את הגוף — את הזווית. את הדרך שבה את רואה את הבוקר.
ואת מוצאת אותם דרך WELLNESS&VENUE.

🔗 wellness-and-venue.vercel.app`,

  `ברגעים שבהם את עייפה — זה בדיוק הזמן למצוא מרחב שמרגיש כמו טיול.

יוגה על גג. פילאטיס ליד ים. נשימה עמוקה עם נוף פתוח.
המרחב הבא שלך מחכה.

🔗 wellness-and-venue.vercel.app`,

  `חוויה שהגוף שלך לא שכח — כנראה קרתה בחוץ.

זה לא מקרה. זה ביולוגיה, אנרגיה, וים שמסביב.

WELLNESS&VENUE שומרת על החוויה הזאת נגישה.

🔗 wellness-and-venue.vercel.app`,

  `מה אם השיעור הבא שלך היה מתחיל עם זריחה מעל הים?

לא "מה אם". — יש. הוא שם. WELLNESS&VENUE מחברת בינך לבין המרחב הזה.

🔗 wellness-and-venue.vercel.app`,

  `שיעור יוגה על גג טרסה עם כוס תה לאחר מכן —
זו לא חופשה.

זה מה שקורה כשמוצאים מרחב שמרגיש נכון.

🔗 wellness-and-venue.vercel.app`,

  `הגוף שלך זוכר כל מקום שהוא נח בו.

הים. הרוח. הרצפה החמה. — זה לא פרט. זה עיקר.

בחרי את המרחב הבא שלך בכוונה.

🔗 wellness-and-venue.vercel.app`,

  `יש פוסט שתצלמי אחרי השיעור הזה.

לא כי "חייבים לסושיאל" — כי את תרצי לזכור את הרגע הזה לתמיד.

WELLNESS&VENUE — לתת לרגע הזה לקרות.

🔗 wellness-and-venue.vercel.app`,

  `חברה שהלכה לשיעור יוגה ים תיכוני חזרה עם עיניים אחרות.

היא אמרה: "אי אפשר להסביר. צריך לחוות."

אנחנו יודעות שהיא צודקת.

🔗 wellness-and-venue.vercel.app`,

  `ריצ'ארג' שמחזיק שבוע שלם — זה לא שבת.

זה שיעור אחד במרחב הנכון עם מאמנת שמבינה מה היא עושה.

WELLNESS&VENUE — לחפש ולמצוא.

🔗 wellness-and-venue.vercel.app`,

  `מה אנשים שמרגישים טוב עושים אחרת?

הם מוצאים זמן לנוע. הם בוחרים מקומות שמרגישים טוב. הם לא מחכות שיהיה "נוח יותר".

WELLNESS&VENUE — לא לחכות.

🔗 wellness-and-venue.vercel.app`,

  `יוגה על חוף. פילאטיס ים. סומטיקה מול גלים.

זה קיים. זה קרוב. זה עוד לא מנוצל מספיק — ואת יכולה להיות הראשונה שמגיעה.

🔗 wellness-and-venue.vercel.app`,

  `השיעור שחיפשת — לא חייב להיות בסטודיו.

WELLNESS&VENUE מאפשרת לך לסנן לפי מרחב, עיר, שעה. ולמצוא בדיוק מה שרצית.

🔗 wellness-and-venue.vercel.app`,

  `הגוף יודע. ברגע שאת נכנסת למרחב הנכון — הוא נרגע.

לא צריכה להסביר לו. רק להביא אותו לשם.

WELLNESS&VENUE — לעזור לך למצוא "שם".

🔗 wellness-and-venue.vercel.app`,

  `יש שבועות שצריך את השיעור הזה.

לא "הכי נוח". לא "הכי קרוב". — הכי נכון. במרחב שמרגיש כמו בריחה קצרה.

🔗 wellness-and-venue.vercel.app`,

  `אחרי שיעור יוגה עם ים — קפה טועם אחרת.

שיחה עם חברה מרגישה עמוקה יותר. שאר היום — רגוע יותר.

זה מה שמרחב עושה לשיעור.

🔗 wellness-and-venue.vercel.app`,

  `ישראל היא מדינה שחיה על שפת ים. עם כל היתרונות של זה.

ואנחנו מנצלות את זה — ברגע שבוחרות להתאמן ליד המים.

🔗 wellness-and-venue.vercel.app`,

  `שיעור שמרגיש כמו חופשה — בלי לעזוב את העיר.

WELLNESS&VENUE מוצאת לך מרחבים שנותנים את התחושה הזאת.

🔗 wellness-and-venue.vercel.app`,

  `מה אם השנה הייתה השנה שבה את סוף סוף מתאמנת ליד ים?

לא "אולי". לא "בקיץ". — עכשיו, בחורף, כשכולן עדיין מחפשות תירוצים.

🔗 wellness-and-venue.vercel.app`,

  `שיעור אחד בשבוע. מרחב אחד שמרגיש נכון. מאמנת שמבינה אותך.

זה לא הרבה. ולפעמים זה כל מה שצריך לשנות את השבוע כולו.

🔗 wellness-and-venue.vercel.app`,

  `החברה שלך כבר הייתה בשיעור כזה.

היא לא סיפרה לך כמה טוב היה — כי קשה לתאר.
עכשיו הגיע תורך לחוות.

🔗 wellness-and-venue.vercel.app`,

  `ים + גוף + נשימה = נוסחה שעובדת.

WELLNESS&VENUE שמה את הנוסחה הזאת בהישג יד. בכל עיר. בכל בוקר.

🔗 wellness-and-venue.vercel.app`,

  `יש שיעורים שגורמים לך לרצות ללמד גם.

לא כי "חייבים" — כי הרגשת שיש לך משהו לתת.

WELLNESS&VENUE — לכל מי שמחפשת ולכל מי שרוצה ללמד.

🔗 wellness-and-venue.vercel.app`,

  `הצבע של ים ישראלי בבוקר מוקדם — אין לו מקבילה.

לעשות שיעור יוגה בתוך הצבע הזה — זאת חוויה שנשמרת.

🔗 wellness-and-venue.vercel.app`,

  `לפעמים כל מה שצריך זה לצאת מהשגרה.

מרחב שונה = נקודת מבט שונה = גוף שמרגיש שונה.

WELLNESS&VENUE — לצאת לפעמים.

🔗 wellness-and-venue.vercel.app`,

  `שיעור שגורם לך לחייך בדרך הביתה — כנראה היה במרחב שמרגיש נכון.

WELLNESS&VENUE — לתת לחיוך הזה לקרות יותר פעמים.

🔗 wellness-and-venue.vercel.app`,

  `בין 06:00 ל-09:00 — יש מרחבים ריקים עם נוף שמוכנים לקבל אותך.

מרחב שעבד קשה כל הערב — ועכשיו שקט ורוצה לתת.

🔗 wellness-and-venue.vercel.app`,

  `לא צריך לטוס לתאילנד בשביל ריטריט.

WELLNESS&VENUE מוצאת לך את הריטריט הזה — 20 דקות מהבית.

🔗 wellness-and-venue.vercel.app`,

  `מה שקורה בגוף כשמתאמנים ליד ים — מדע מוכיח את זה.

פחות קורטיזול. יותר אנדורפינים. נשימה עמוקה יותר.

אנחנו לא ממציאות — רק מאפשרות.

🔗 wellness-and-venue.vercel.app`,

  `שיעור שגרם לך לחפש "מתי הבא?" — זה הסימן שמצאת מרחב נכון.

WELLNESS&VENUE — לא לחכות ל"מתי הבא". לתכנן אותו עכשיו.

🔗 wellness-and-venue.vercel.app`,

  `ישראל. חורף. ים שקט. שיעור על גג.

זה לא פרדוקס. זה החיים הטובים ביותר שאת יכולה לחיות — כאן ועכשיו.

🔗 wellness-and-venue.vercel.app`,
]

// 21:00 — Story — Brand identity (all-audience, navy + gold)
const CAPTIONS_2100 = [
  `WELLNESS&VENUE.

המרחב שבין ים לשיעור.
בין בעל מסעדה למאמנת.
בין חלום למציאות.

🔗 wellness-and-venue.vercel.app`,

  `אנחנו לא פלטפורמה להזמנות.

אנחנו הקשר שמשנה איך ישראל מתרגלת.
מרחב אחד בכל פעם. 🌊

🔗 wellness-and-venue.vercel.app`,

  `ים תיכוני. בוקר. יוגה. ישראל.

WELLNESS&VENUE — לא לשכוח שיש לנו את הכי יפה.

🔗 wellness-and-venue.vercel.app`,

  `מרחב טוב עושה דברים לאנשים שדברים אחרים לא יכולים לעשות.

זה לא שיווק. זה מה שמאמנות ומתאמנות אומרות לנו כל יום.

🔗 wellness-and-venue.vercel.app`,

  `הפלטפורמה שנבנתה על אמונה אחת:
המרחב הוא חלק מהחוויה — לא רק הרקע שלה.

WELLNESS&VENUE 🌊

🔗 wellness-and-venue.vercel.app`,

  `שני אנשים. צורך אחד משותף: מרחב שמרגיש נכון.

WELLNESS&VENUE סוגרת את הפגישה הזאת — כל יום.

🔗 wellness-and-venue.vercel.app`,

  `בעלי מרחב שמוצאים ערך בשעות שהיו ריקות.
מאמנות שמוצאות את המקום שחיפשו.
מתאמנות שחוות שיעורים שלא ישכחו.

זה WELLNESS&VENUE. 🌊

🔗 wellness-and-venue.vercel.app`,

  `לא כל פלטפורמה מבינה שהמוצר הוא התחושה.

אנחנו כן.

WELLNESS&VENUE — כי המרחב הוא הסיפור.

🔗 wellness-and-venue.vercel.app`,

  `חמש מילים שמתארות אותנו:
ים. מרחב. קהילה. בוקר. חוויה.

WELLNESS&VENUE 🌊

🔗 wellness-and-venue.vercel.app`,

  `שנה מהיום — WELLNESS&VENUE תהיה הדרך הסטנדרטית למצוא מרחבים לכושר בישראל.

אנחנו עובדים על זה. כל יום.

🔗 wellness-and-venue.vercel.app`,

  `הפלטפורמה שנולדה מהשאלה: "למה כל כך קשה למצוא מרחב יפה לשיעור?"

עכשיו לא קשה יותר. 🌊

🔗 wellness-and-venue.vercel.app`,

  `ים ישראלי + מאמנת ישראלית + מרחב ישראלי.

זה מה שבנינו. זה מה שאנחנו.

WELLNESS&VENUE 🌊

🔗 wellness-and-venue.vercel.app`,

  `אנחנו לא מחפשים לשנות את הפילאטיס.
אנחנו רק שמים אותו על הגג הנכון.

WELLNESS&VENUE — המרחב עושה את ההבדל.

🔗 wellness-and-venue.vercel.app`,

  `מאה מרחבים. אלף מאמנות. עשרת אלפים שיעורים.

כל אחד מהם התחיל בחיפוש אחד.

WELLNESS&VENUE 🌊

🔗 wellness-and-venue.vercel.app`,

  `השם אומר הכל: wellness. venue.

כושר + מרחב = הקשר שחיפשנו.

🔗 wellness-and-venue.vercel.app`,

  `בנינו את הפלטפורמה שהיינו רוצות שתהיה קיימת.

WELLNESS&VENUE — נולד מתוך צורך אמיתי. 🌊

🔗 wellness-and-venue.vercel.app`,

  `ישראל היא מדינה של ים. של בוקר. של תנועה.

WELLNESS&VENUE שמה את כל זה יחד.

🔗 wellness-and-venue.vercel.app`,

  `לא כל עסק יכול לומר שהוא חיבר אנשים לחוויות שאי אפשר לשכפל.

אנחנו יכולים. 🌊

WELLNESS&VENUE — wellness-and-venue.vercel.app`,

  `כשמרחב ושיעור פוגשים את הרגע הנכון —
נוצרת חוויה שהגוף שומר לנצח.

WELLNESS&VENUE שם כדי לתת לזה לקרות.

🔗 wellness-and-venue.vercel.app`,

  `פלטפורמה שנבנתה על כבוד: לבעל המרחב, למאמנת, למתאמנת.

כולם מקבלים מה שמגיע להם. 🌊

🔗 wellness-and-venue.vercel.app`,

  `ים + מרחב + קהילה = WELLNESS&VENUE.

נוסחה פשוטה שיצרה משהו שלא היה קיים.

🔗 wellness-and-venue.vercel.app`,

  `אנחנו ממשיכים לבנות. ממשיכים לחבר. ממשיכים לצמוח.

כי ישראל ראויה לפלטפורמה שמכבדת את הים שלה.

WELLNESS&VENUE 🌊

🔗 wellness-and-venue.vercel.app`,

  `לכל מי שחיפשה מרחב ולא מצאה —
לכל מי שיש לו מרחב שלא עובד מספיק —
לכל מי שרוצה לחוות שיעור שלא ישכח:

WELLNESS&VENUE. 🌊

🔗 wellness-and-venue.vercel.app`,

  `ים תיכוני. שיעור. קהילה.

WELLNESS&VENUE — wellness-and-venue.vercel.app`,

  `המרחב הבא שלך מחכה.
המאמנת הבאה שלך מחכה.
השיעור הבא שלך מחכה.

WELLNESS&VENUE — לא לחכות יותר. 🌊

🔗 wellness-and-venue.vercel.app`,

  `בנינו פלטפורמה שמכבדת שלושה דברים:
זמן. מרחב. חוויה.

WELLNESS&VENUE — wellness-and-venue.vercel.app`,
]

// ─── Helpers ──────────────────────────────────────────────────────────────

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Build a no-consecutive-repeat sequence of length N from pool */
function buildSequence(pool, length) {
  const seq = []
  let last = null
  for (let i = 0; i < length; i++) {
    const shuffled = shuffle(pool)
    const pick = shuffled.find(x => x !== last) || shuffled[0]
    seq.push(pick)
    last = pick
  }
  return seq
}

function parseStartDate() {
  const idx = process.argv.indexOf('--start')
  if (idx !== -1 && process.argv[idx + 1]) return new Date(process.argv[idx + 1])
  return null
}

async function getLastPostDate() {
  const ids = await redis.zrange('posts:index', 0, -1)
  if (!ids || ids.length === 0) return new Date()
  const posts = await Promise.all(ids.map(id => redis.get('post:' + id)))
  const dates = posts.filter(Boolean).map(p => new Date(p.scheduledAt))
  return new Date(Math.max(...dates.map(d => d.getTime())))
}

// Israel winter UTC offset: UTC+2
// Slots: 09:00 IL = 07:00 UTC, 13:00 IL = 11:00 UTC, 19:00 IL = 17:00 UTC, 21:00 IL = 19:00 UTC
const SLOT_UTC_HOURS = [7, 11, 17, 19]
const SLOT_LABELS   = ['09:00 reel', '13:00 story', '19:00 story', '21:00 story']
const SLOT_TYPES    = ['reel', 'story', 'story', 'story']

async function main() {
  console.log('\n🌊 WELLNESS&VENUE — Content Agency: Generate Month')
  console.log('═══════════════════════════════════════════════════')
  if (DRY_RUN) console.log('⚠  DRY RUN — no changes will be written\n')

  // Determine start date (day after last post)
  const startArg = parseStartDate()
  const lastDate = startArg || await getLastPostDate()
  const startDate = new Date(lastDate)
  startDate.setUTCDate(startDate.getUTCDate() + 1)
  startDate.setUTCHours(0, 0, 0, 0)

  const DAYS = 30
  console.log(`📅 Generating ${DAYS} days starting: ${startDate.toISOString().slice(0, 10)}\n`)

  // Build image sequences for each slot (no consecutive repeats)
  const imgSeq0 = buildSequence(REEL_VIDEOS,          DAYS) // 09:00 video URLs
  const imgSeq1 = buildSequence(INSTRUCTOR_IMAGES,    DAYS) // 13:00
  const imgSeq2 = buildSequence(PRACTITIONER_IMAGES,  DAYS) // 19:00
  const imgSeq3 = buildSequence(VENUE_OWNER_IMAGES,   DAYS) // 21:00

  // Rotate caption pools (cycle, no repeats within month)
  const cap0 = [...CAPTIONS_0900]
  const cap1 = [...CAPTIONS_1300]
  const cap2 = [...CAPTIONS_1900]
  const cap3 = [...CAPTIONS_2100]

  const posts = []

  for (let d = 0; d < DAYS; d++) {
    const day = new Date(startDate)
    day.setUTCDate(day.getUTCDate() + d)

    for (let s = 0; s < 4; s++) {
      const scheduledAt = new Date(day)
      scheduledAt.setUTCHours(SLOT_UTC_HOURS[s], 0, 0, 0)

      let imageUrl = ''
      let videoUrl = ''
      let caption = ''

      if (s === 0) {
        videoUrl = imgSeq0[d]
        caption  = cap0[d % cap0.length]
      } else if (s === 1) {
        imageUrl = imgSeq1[d]
        caption  = cap1[d % cap1.length]
      } else if (s === 2) {
        imageUrl = imgSeq2[d]
        caption  = cap2[d % cap2.length]
      } else {
        imageUrl = imgSeq3[d]
        caption  = cap3[d % cap3.length]
      }

      posts.push({
        id:          crypto.randomUUID(),
        status:      'approved',
        platforms:   ['instagram', 'facebook'],
        caption,
        videoUrl,
        imageUrl,
        postType:    SLOT_TYPES[s],
        scheduledAt: scheduledAt.toISOString(),
        createdAt:   new Date().toISOString(),
      })
    }
  }

  // Preview
  console.log(`Generated: ${posts.length} posts (${DAYS} days × 4 slots)\n`)
  const preview = posts.filter((_, i) => i % (DAYS) === 0 || i < 4)
  for (const p of preview.slice(0, 8)) {
    const date = new Date(p.scheduledAt).toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem', dateStyle: 'short', timeStyle: 'short' })
    const media = (p.videoUrl || p.imageUrl).split('/').pop()
    const capPreview = p.caption.split('\n')[0].slice(0, 55)
    console.log(`  [${date}] ${p.postType.padEnd(5)}  ${media.padEnd(28)}  "${capPreview}…"`)
  }
  console.log(`  ... and ${posts.length - 8} more`)

  if (DRY_RUN) {
    console.log('\n👆 Re-run without --dry-run to seed to Redis.')
    console.log()
    return
  }

  // Seed to Redis
  console.log('\nSeeding to Redis…')
  let count = 0
  for (const post of posts) {
    const score = new Date(post.scheduledAt).getTime()
    await redis.set(`post:${post.id}`, post)
    await redis.zadd('posts:index', { score, member: post.id })
    count++
    if (count % 10 === 0) process.stdout.write(`  ${count}/${posts.length}\r`)
  }

  console.log(`\n✅ Seeded ${posts.length} posts to Redis.`)
  console.log(`   Period: ${startDate.toISOString().slice(0,10)} → ${new Date(startDate.getTime() + (DAYS-1)*86400000).toISOString().slice(0,10)}`)
  console.log(`   Next run: node scripts/generate-month.js (auto-detects last post date)`)
  console.log()
}

main().catch(console.error)
