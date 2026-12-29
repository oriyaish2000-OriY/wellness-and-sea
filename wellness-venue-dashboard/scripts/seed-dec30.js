#!/usr/bin/env node
/**
 * seed-dec30.js — Seeds unique content from Dec 30, 2026.
 * Each slot stops when its caption pool is exhausted (NO wrap-around).
 * Reports exact end date per slot.
 */
require('dotenv').config({ path: '.env.local' })
const { Redis } = require('@upstash/redis')
const crypto = require('crypto')

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
})

const CDN = 'https://pub-acda276e63404977ae07339dfb0fa2dd.r2.dev'

const REEL_POOL = [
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
const INST_POOL = Array.from({ length: 6 }, (_, i) => `${CDN}/stories/instructor-${i + 1}.png`)
const PRAC_POOL = Array.from({ length: 6 }, (_, i) => `${CDN}/stories/practitioner-${i + 1}.png`)
const VOWN_POOL = Array.from({ length: 6 }, (_, i) => `${CDN}/stories/venue-owner-${i + 1}.png`)

function pick(pool, last) {
  const s = [...pool].sort(() => Math.random() - 0.5)
  return s.find(x => x !== last) || s[0]
}

// ─── 30 unique captions — 09:00 Reel (venue owners) ────────────────────────
const CAPTIONS_0900 = [
  `הבוקר הכי שקט שיש לך במסעדה — מה אם היה מייצר הכנסה?\n\nאלפי מאמנות מחפשות בדיוק מה שיש לך: מרחב עם נוף, אוויר, ואנרגיה.\n\nWELLNESS&VENUE — הפלטפורמה שהופכת שעות מתות לחיות.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש לך גג? טרסה? חצר? נוף לים?\n\nזה בדיוק מה שמאמנת היוגה שמחפשת מרחב לשיעור הבוקר שלה חולמת עליו.\n\nהמרחב שלך שווה יותר ממה שאתה חושב.\n\n🔗 wellness-and-venue.vercel.app`,
  `שאלה אחת: כמה שעות ביום המרחב שלך פתוח לשמיים?\n\nWELLNESS&VENUE מביאה מאמנות בוגרות שמחפשות בדיוק את זה.\n\n📋 הרשמה פשוטה. 📅 אתה קובע. ✅ אנחנו מדאגים לשאר.\n\n🔗 wellness-and-venue.vercel.app`,
  `בעלי מסעדות ביחד עם מאמנות כושר — נשמע מוזר?\n\nזה בדיוק המהלך הכי חכם.\nשעות בוקר שהיו ריקות — עכשיו מלאות בשיעורי יוגה על הגג.\n\n🔗 wellness-and-venue.vercel.app`,
  `לרשום את המרחב שלך לוקח 5 דקות.\nהראשון שעשה את זה באזור שלך — כבר עשה את זה.\n\nהמרחב מחכה. המאמנות מחפשות. הזמן עכשיו.\n\n🔗 wellness-and-venue.vercel.app`,
  `ים תיכוני, בוקר מוקדם, שיעור יוגה על הטרסה —\nזו לא פנטזיה. זה לוח הזמנים של עשרות מסעדות שכבר עובדות איתנו.\n\n🔗 wellness-and-venue.vercel.app`,
  `פלטפורמה אחת. אלפי מאמנות.\n\nWELLNESS&VENUE מחברת בין המרחבים הכי יפים לים לבין המאמנות שמחפשות אותם.\n\nהרשמה חינמית. התחלה מחר בבוקר.\n\n🔗 wellness-and-venue.vercel.app`,
  `לא כל מסעדה יכולה להיות מרחב כושר.\nאבל כל מסעדה עם נוף, אוויר ורוח ים — יכולה.\n\n🔗 wellness-and-venue.vercel.app`,
  `בוקר בישראל. 06:30. ים שקט. טרסה ריקה.\n\nזה המרחב שמאמנת יוגה חולמת עליו.\nאתה כבר יש לך אותו — היא עדיין מחפשת אותו.\n\n🔗 wellness-and-venue.vercel.app`,
  `הקיץ הבא כבר מתוכנן אצל המאמנות הכי טובות בישראל.\n\n5 דקות להרשמה. קיץ שלם של תפוסה.\n\n🔗 wellness-and-venue.vercel.app`,
  `ארוחת הבוקר ב-09:00. שיעור יוגה ב-07:00. אותו מרחב.\n\nשתי הכנסות שונות. מרחב אחד שעובד בלי הפסקה.\n\n🔗 wellness-and-venue.vercel.app`,
  `שמענו בעלי מרחב אומרים: "לא חשבתי שיש ביקוש".\n\nלאחר שהצטרפו: הפוך לחלוטין.\n\nתן לנו להוכיח לך.\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנת שרצתה מרחב לשיעור בוקר — מצאה מסעדה ים תיכונית עם גג פנורמי.\n\nעכשיו הוא יודע שהגג שווה. עכשיו גם אתה.\n\n🔗 wellness-and-venue.vercel.app`,
  `שעת בוקר שקטה + מרחב עם ים = שיעור שמאמנת לא תשכח.\n\nWELLNESS&VENUE מדאגת לכל השאר.\n\n🔗 wellness-and-venue.vercel.app`,
  `הרשמת בעל מרחב לוקחת פחות מזמן כוס קפה.\n\nשם. תמונות. זמינות. מחיר. — זה הכל.\n\n🔗 wellness-and-venue.vercel.app`,
  `עונת הקיץ קרובה. מאמנות כבר מזמינות מקומות.\n\nבעלי מרחב שנרשמו מוקדם — מקבלים את הבקשות הראשונות.\n\n🔗 wellness-and-venue.vercel.app`,
  `ים + מאמנת + מרחב בוקר = נוסחה שעובדת.\n\nWELLNESS&VENUE — wellness-and-venue.vercel.app`,
  `חלון ים. עץ זית. ריצפת אבן.\n\nאתה כבר בנית את זה. היא עדיין מחפשת.\nבוא נסגור את הפגישה הזאת.\n\n🔗 wellness-and-venue.vercel.app`,
  `כמה שיעורים ביום יכול המרחב שלך לאחסן לפני שהמסעדה נפתחת?\n\nכל שיעור = מאמנת שחזרה. קהל שחשוף.\n\n🔗 wellness-and-venue.vercel.app`,
  `בוקר ים תיכוני. קפה ריחני. מאמנת שמנהיגה קבוצה על הגג שלך.\n\nהמרחב שלך מחכה לסיפור שלו.\n\n🔗 wellness-and-venue.vercel.app`,
  `הצטרפו לרשת המרחבים שמשנה את הבוקר הישראלי.\n\nמסעדות. בתי קפה עם גג. מלונות בוטיק. חצרות נסתרות.\n\n🔗 wellness-and-venue.vercel.app`,
  `מה שמאמנות מחפשות: מרחב, אנרגיה, ים, בוקר.\nמה שיש לך: בדיוק זה.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש לך מה שרוב המאמנות בישראל מחפשות:\nמרחב שמרגיש כמו יציאה לחו"ל — אבל 10 דקות מהבית.\n\n🔗 wellness-and-venue.vercel.app`,
  `ים. שקיעה. שיעור.\n\nWELLNESS&VENUE סוגרת את הפגישה בין הנוף שלך לביקוש שלה.\n\n🔗 wellness-and-venue.vercel.app`,
  `לא צריך להשקיע בתשתית. לא צריך לשנות כלום.\n\nמרחב קיים + זמינות פנויה + פלטפורמה = הכנסה חדשה מהבוקר.\n\n🔗 wellness-and-venue.vercel.app`,
  `הפלטפורמה שמשנה את שעות הבוקר של ישראל.\n\nמסעדות שהיו סגורות ב-07:00 — עכשיו מאוכלסות.\n\n🔗 wellness-and-venue.vercel.app`,
  `ים תיכוני + מאמנת ישראלית + מרחב שפותח ב-07:00.\n\nזו לא נוסחה מורכבת. זה פשוט עובד.\n\n🔗 wellness-and-venue.vercel.app`,
  `המרחב שיש לך הוא מה שחסר למאמנת שחולמת ללמד על הים.\n\nעכשיו יש לכם פלטפורמה משותפת.\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנות מחפשות מרחבים בכל עיר ים תיכונית בישראל.\n\nתל אביב. יפו. הרצליה. נתניה. חיפה. עכו.\n\n🔗 wellness-and-venue.vercel.app`,
  `5 דקות הרשמה. חודש של שיעורים. שנה של קהל חדש.\n\nWELLNESS&VENUE — wellness-and-venue.vercel.app`,
]

// ─── 30 unique captions — 13:00 Story (instructors, female voice) ───────────
const CAPTIONS_1300 = [
  `את זוכרת את השיעור הראשון שלימדת בחוץ?\n\nהרוח. הקול שלך שמתפשט מעל הים. הקבוצה שמרגישה משהו שונה לגמרי.\n\nWELLNESS&VENUE שומרת על המרחב הזה פתוח בשבילך.\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנת טובה יודעת: השיעור מתחיל לפני שאת פותחת את הפה.\n\nהנוף. הריח. הצליל. — כל אלה הם חלק מהתכנית שלך.\n\nתבחרי מרחב שמדבר בשבילך.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש שיעורים שהתלמידות לא שוכחות לעולם.\n\nכולם קרו בחוץ. ליד ים. עם רוח קלה.\n\nWELLNESS&VENUE יש לה עוד מאות מרחבים כאלה.\n\n🔗 wellness-and-venue.vercel.app`,
  `לא כל מרחב מתאים לכל מאמנת.\n\nהמרחב שמתאים לך בדיוק — כבר מחכה.\n\n🔗 wellness-and-venue.vercel.app`,
  `מה היה קורה אם הסטודיו הבא שלך היה מרפסת ים?\n\nלא דמיון. — מרחב אמיתי שמאמנות כמוך מזמינות כבר עכשיו.\n\n🔗 wellness-and-venue.vercel.app`,
  `ניידות היא מתנה. 🌍\n\nכמאמנת, את לא חייבת לסטודיו אחד.\nWELLNESS&VENUE שומרת את המרחבים נגישים.\n\n🔗 wellness-and-venue.vercel.app`,
  `שמענו ממאמנות שהגיעו לפלטפורמה: "לא ידעתי שיש כל כך הרבה מקומות כאלה."\n\nעכשיו את יודעת.\n\n🔗 wellness-and-venue.vercel.app`,
  `השיעור של מחר כבר יכול להיות שונה לחלוטין מהיום.\n\nמרחב חדש. נוף חדש. אנרגיה חדשה.\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנת ים תיכונית — זה לא תואר. זו בחירה.\n\nלבחור ללמד ליד מים. לבחור מרחב שמרגיש נכון.\n\n🔗 wellness-and-venue.vercel.app`,
  `השיעור שתמיד דמיינת לא חייב להישאר בדמיון.\n\nWELLNESS&VENUE יעזור לך למצוא אותו.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש משהו בללמד ליד הים שמשנה את הקבוצה.\n\nפחות פחד. יותר נוכחות. תנועה שמגיעה מבפנים.\n\n🔗 wellness-and-venue.vercel.app`,
  `בחרי מרחב כמו שאת בוחרת מוזיקה לשיעור: בדייקנות.\n\nכי המרחב משפיע על הטון. על הקצב. על מה שהתלמידות מרגישות.\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנת שלא הכירה את WELLNESS&VENUE חיפשה מרחבים שבועות.\n\nמאמנת שמכירה — מוצאת תוך 3 דקות.\n\n🔗 wellness-and-venue.vercel.app`,
  `בוקר עם ים ומאמנת שמוכנה — זה כל מה שצריך.\n\nהמרחב מחכה. את מוכנה?\n\n🔗 wellness-and-venue.vercel.app`,
  `ללמד ברחבי ישראל — מחיפה לאילת — זה אפשרי.\n\nכשמרחבים נגישים, את חופשייה לנוע.\n\n🔗 wellness-and-venue.vercel.app`,
  `שיעור של שעה במרחב הנכון שווה יותר מחודש של שיעורים בחדר ריק.\n\n🔗 wellness-and-venue.vercel.app`,
  `מדריכת יוגה. מדריכת פילאטיס. מדריכת TRX. מדריכת מדיטציה.\n\nכולן מוצאות מרחבים ב-WELLNESS&VENUE. כולן חזרו.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש מרחבים שמוסיפים ל-CV שלך בלי שתצטרכי לכתוב מילה.\n\n"שיעור יוגה על הגג של מסעדה ים תיכונית" — זה כבר מספר סיפור.\n\n🔗 wellness-and-venue.vercel.app`,
  `השיעור המדהים ביותר שנתת — איפה הוא היה?\n\nב-99% מהמקרים: בחוץ. עם ים.\n\nWELLNESS&VENUE שמה את המרחבים האלה בהישג יד.\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנת שמאמינה במרחב שלה — תלמידות שמאמינות בה.\n\nהמרחב הוא חלק מהמסר. בחרי אותו בכוונה.\n\n🔗 wellness-and-venue.vercel.app`,
  `ישראל היא אחת המדינות עם הקו החוף היפה בעולם.\n\nללמד בתוך הנוף הזה — זו בחירה.\n\n🔗 wellness-and-venue.vercel.app`,
  `תלמידה שסיימה שיעור וכתבה לך: "מחר שוב?" — זה הסימן שעשית משהו נכון.\n\nWELLNESS&VENUE — לתת לזה לקרות שוב ושוב.\n\n🔗 wellness-and-venue.vercel.app`,
  `הפלטפורמה שמאמנות בוחרות כי היא מכבדת את הזמן שלהן.\n\n3 דקות למצוא מרחב. 2 דקות להזמין.\n\n🔗 wellness-and-venue.vercel.app`,
  `ללמד פילאטיס על רצפת עץ ישנה עם נוף לים — זה לא "אופציה".\nזה "הדרך".\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנת שמחפשת מרחב היום — יכולה להזמין אותו לשיעור מחר.\n\n🔗 wellness-and-venue.vercel.app`,
  `שתי מאמנות. אותה עיר. אחת מצאה מרחב תוך 4 דקות.\n\nההבדל: WELLNESS&VENUE.\n\n🔗 wellness-and-venue.vercel.app`,
  `מרחב שמרגיש כמו בחו"ל — אבל 20 דקות מהבית.\n\nזה מה שמאמנות אומרות שמצאו.\n\n🔗 wellness-and-venue.vercel.app`,
  `השיעור שתרצי ללמד בקיץ הבא — תתחילי לחפש לו מרחב עכשיו.\n\nהטובים מתמלאים. המוקדמות מנצחות.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש טוב להביא את עצמך למקום חדש לפעמים.\n\nמרחב חדש = נקודת מבט חדשה = אנרגיה חדשה.\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנת ים תיכונית. זו לא הגדרה. זו זהות.\n\nWELLNESS&VENUE — wellness-and-venue.vercel.app`,
]

// ─── 30 unique captions — 19:00 Story (practitioners/students, FOMO) ────────
const CAPTIONS_1900 = [
  `יש שיעורים שמשנים לך משהו.\n\nלא את הגוף — את הזווית. את הדרך שבה את רואה את הבוקר.\n\nWELLNESS&VENUE — לתת לזה לקרות.\n\n🔗 wellness-and-venue.vercel.app`,
  `ברגעים שבהם את עייפה — זה בדיוק הזמן למצוא מרחב שמרגיש כמו טיול.\n\nיוגה על גג. פילאטיס ליד ים. נשימה עמוקה.\n\n🔗 wellness-and-venue.vercel.app`,
  `חוויה שהגוף שלך לא שכח — כנראה קרתה בחוץ.\n\nWELLNESS&VENUE שומרת על החוויה הזאת נגישה.\n\n🔗 wellness-and-venue.vercel.app`,
  `מה אם השיעור הבא שלך היה מתחיל עם זריחה מעל הים?\n\nWELLNESS&VENUE מחברת בינך לבין המרחב הזה.\n\n🔗 wellness-and-venue.vercel.app`,
  `שיעור יוגה על גג טרסה עם כוס תה לאחר מכן —\nזה מה שקורה כשמוצאים מרחב שמרגיש נכון.\n\n🔗 wellness-and-venue.vercel.app`,
  `הגוף שלך זוכר כל מקום שהוא נח בו.\n\nהים. הרוח. הרצפה החמה. — זה עיקר.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש פוסט שתצלמי אחרי השיעור הזה.\n\nכי את תרצי לזכור את הרגע הזה לתמיד.\n\n🔗 wellness-and-venue.vercel.app`,
  `חברה שהלכה לשיעור יוגה ים תיכוני חזרה עם עיניים אחרות.\n\n"אי אפשר להסביר. צריך לחוות."\n\n🔗 wellness-and-venue.vercel.app`,
  `ריצ'ארג' שמחזיק שבוע שלם — זה שיעור אחד במרחב הנכון.\n\nWELLNESS&VENUE — לחפש ולמצוא.\n\n🔗 wellness-and-venue.vercel.app`,
  `מה אנשים שמרגישים טוב עושים אחרת?\n\nהם בוחרים מקומות שמרגישים טוב. לא מחכים שיהיה "נוח יותר".\n\n🔗 wellness-and-venue.vercel.app`,
  `יוגה על חוף. פילאטיס ים. סומטיקה מול גלים.\n\nזה קיים. זה קרוב. ואת יכולה להיות הראשונה שמגיעה.\n\n🔗 wellness-and-venue.vercel.app`,
  `הגוף יודע. ברגע שאת נכנסת למרחב הנכון — הוא נרגע.\n\nWELLNESS&VENUE — לעזור לך למצוא "שם".\n\n🔗 wellness-and-venue.vercel.app`,
  `יש שבועות שצריך את השיעור הזה.\n\nלא "הכי נוח" — הכי נכון. במרחב שמרגיש כמו בריחה קצרה.\n\n🔗 wellness-and-venue.vercel.app`,
  `אחרי שיעור יוגה עם ים — קפה טועם אחרת.\n\nזה מה שמרחב עושה לשיעור.\n\n🔗 wellness-and-venue.vercel.app`,
  `ישראל היא מדינה שחיה על שפת ים.\n\nואנחנו מנצלות את זה — ברגע שבוחרות להתאמן ליד המים.\n\n🔗 wellness-and-venue.vercel.app`,
  `שיעור שמרגיש כמו חופשה — בלי לעזוב את העיר.\n\nWELLNESS&VENUE מוצאת לך מרחבים שנותנים את התחושה הזאת.\n\n🔗 wellness-and-venue.vercel.app`,
  `מה אם השנה הייתה השנה שבה את סוף סוף מתאמנת ליד ים?\n\nלא "אולי". — עכשיו.\n\n🔗 wellness-and-venue.vercel.app`,
  `שיעור אחד בשבוע. מרחב אחד שמרגיש נכון.\n\nזה לפעמים כל מה שצריך לשנות את השבוע כולו.\n\n🔗 wellness-and-venue.vercel.app`,
  `החברה שלך כבר הייתה בשיעור כזה.\n\nהיא לא סיפרה לך כמה טוב היה — כי קשה לתאר.\nעכשיו הגיע תורך.\n\n🔗 wellness-and-venue.vercel.app`,
  `ים + גוף + נשימה = נוסחה שעובדת.\n\nWELLNESS&VENUE שמה אותה בהישג יד. בכל עיר. בכל בוקר.\n\n🔗 wellness-and-venue.vercel.app`,
  `הצבע של ים ישראלי בבוקר מוקדם — אין לו מקבילה.\n\nלעשות שיעור יוגה בתוך הצבע הזה — זאת חוויה שנשמרת.\n\n🔗 wellness-and-venue.vercel.app`,
  `לפעמים כל מה שצריך זה לצאת מהשגרה.\n\nמרחב שונה = נקודת מבט שונה = גוף שמרגיש שונה.\n\n🔗 wellness-and-venue.vercel.app`,
  `שיעור שגורם לך לחייך בדרך הביתה — היה במרחב שמרגיש נכון.\n\n🔗 wellness-and-venue.vercel.app`,
  `לא צריך לטוס לתאילנד בשביל ריטריט.\n\nWELLNESS&VENUE מוצאת לך אותו — 20 דקות מהבית.\n\n🔗 wellness-and-venue.vercel.app`,
  `מה שקורה בגוף כשמתאמנים ליד ים — מדע מוכיח את זה.\n\nפחות קורטיזול. יותר אנדורפינים. נשימה עמוקה יותר.\n\n🔗 wellness-and-venue.vercel.app`,
  `שיעור שגרם לך לחפש "מתי הבא?" — מצאת מרחב נכון.\n\nWELLNESS&VENUE — לתכנן אותו עכשיו.\n\n🔗 wellness-and-venue.vercel.app`,
  `ישראל. חורף. ים שקט. שיעור על גג.\n\nזה החיים הטובים ביותר שאת יכולה לחיות — כאן ועכשיו.\n\n🔗 wellness-and-venue.vercel.app`,
  `בין 06:00 ל-09:00 — יש מרחבים ריקים עם נוף שמוכנים לקבל אותך.\n\n🔗 wellness-and-venue.vercel.app`,
  `ים תיכוני. גוף. נשימה. חוויה שלא תשכחי.\n\nWELLNESS&VENUE — wellness-and-venue.vercel.app`,
  `מרחב שמרגיש נכון = שיעור שמשנה.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
]

// ─── 26 unique captions — 21:00 Story (brand identity) ──────────────────────
const CAPTIONS_2100 = [
  `WELLNESS&VENUE.\n\nהמרחב שבין ים לשיעור.\nבין בעל מסעדה למאמנת.\nבין חלום למציאות.\n\n🔗 wellness-and-venue.vercel.app`,
  `אנחנו לא פלטפורמה להזמנות.\n\nאנחנו הקשר שמשנה איך ישראל מתרגלת.\nמרחב אחד בכל פעם. 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `ים תיכוני. בוקר. יוגה. ישראל.\n\nWELLNESS&VENUE — לא לשכוח שיש לנו את הכי יפה.\n\n🔗 wellness-and-venue.vercel.app`,
  `מרחב טוב עושה דברים לאנשים שדברים אחרים לא יכולים לעשות.\n\nזה מה שמאמנות ומתאמנות אומרות לנו כל יום.\n\n🔗 wellness-and-venue.vercel.app`,
  `הפלטפורמה שנבנתה על אמונה אחת:\nהמרחב הוא חלק מהחוויה — לא רק הרקע שלה.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `שני אנשים. צורך אחד משותף: מרחב שמרגיש נכון.\n\nWELLNESS&VENUE סוגרת את הפגישה הזאת — כל יום.\n\n🔗 wellness-and-venue.vercel.app`,
  `בעלי מרחב שמוצאים ערך בשעות שהיו ריקות.\nמאמנות שמוצאות את המקום שחיפשו.\nמתאמנות שחוות שיעורים שלא ישכחו.\n\nזה WELLNESS&VENUE. 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `לא כל פלטפורמה מבינה שהמוצר הוא התחושה.\n\nאנחנו כן.\n\nWELLNESS&VENUE — כי המרחב הוא הסיפור.\n\n🔗 wellness-and-venue.vercel.app`,
  `חמש מילים שמתארות אותנו:\nים. מרחב. קהילה. בוקר. חוויה.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `הפלטפורמה שנולדה מהשאלה: "למה כל כך קשה למצוא מרחב יפה לשיעור?"\n\nעכשיו לא קשה יותר. 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `ים ישראלי + מאמנת ישראלית + מרחב ישראלי.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `אנחנו לא מחפשים לשנות את הפילאטיס.\nאנחנו רק שמים אותו על הגג הנכון.\n\nWELLNESS&VENUE — המרחב עושה את ההבדל.\n\n🔗 wellness-and-venue.vercel.app`,
  `בנינו את הפלטפורמה שהיינו רוצות שתהיה קיימת.\n\nWELLNESS&VENUE — נולד מתוך צורך אמיתי. 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `ישראל היא מדינה של ים. של בוקר. של תנועה.\n\nWELLNESS&VENUE שמה את כל זה יחד.\n\n🔗 wellness-and-venue.vercel.app`,
  `כשמרחב ושיעור פוגשים את הרגע הנכון —\nנוצרת חוויה שהגוף שומר לנצח.\n\n🔗 wellness-and-venue.vercel.app`,
  `ים + מרחב + קהילה = WELLNESS&VENUE.\n\nנוסחה פשוטה שיצרה משהו שלא היה קיים.\n\n🔗 wellness-and-venue.vercel.app`,
  `אנחנו ממשיכים לבנות. ממשיכים לחבר. ממשיכים לצמוח.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `לכל מי שחיפשה מרחב ולא מצאה —\nלכל מי שיש לו מרחב שלא עובד מספיק:\n\nWELLNESS&VENUE. 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `המרחב הבא שלך מחכה.\nהמאמנת הבאה שלך מחכה.\nהשיעור הבא שלך מחכה.\n\nWELLNESS&VENUE — לא לחכות יותר. 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `בנינו פלטפורמה שמכבדת שלושה דברים:\nזמן. מרחב. חוויה.\n\nWELLNESS&VENUE — wellness-and-venue.vercel.app`,
  `הפלטפורמה שמחברת בין כל מי שאוהב ים לכל מי שרוצה לנוע.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `ים תיכוני. שיעור. קהילה.\n\nWELLNESS&VENUE — wellness-and-venue.vercel.app`,
  `מרחב שמרגיש נכון = שיעור שמשנה.\n\nזה כל מה שחיפשנו לבנות.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `ישראל. ים. בוקר. תנועה. קהילה.\n\nחמישה מילים. פלטפורמה אחת.\n\nWELLNESS&VENUE 🌊`,
  `כל שיעור שמתרחש במרחב שבחרנו — הוא חלק מהסיפור שלנו.\n\nWELLNESS&VENUE — wellness-and-venue.vercel.app`,
  `המרחב הוא הסיפור. אנחנו שומרים שהסיפור ימשיך.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
]

// ─── Slots config ────────────────────────────────────────────────────────────
// 09:00 IL = 07:00 UTC, 13:00 IL = 11:00 UTC, 19:00 IL = 17:00 UTC, 21:00 IL = 19:00 UTC
const SLOTS = [
  { utc: 7,  type: 'reel',  pool: REEL_POOL, caps: CAPTIONS_0900, label: '09:00' },
  { utc: 11, type: 'story', pool: INST_POOL,  caps: CAPTIONS_1300, label: '13:00' },
  { utc: 17, type: 'story', pool: PRAC_POOL,  caps: CAPTIONS_1900, label: '19:00' },
  { utc: 19, type: 'story', pool: VOWN_POOL,  caps: CAPTIONS_2100, label: '21:00' },
]

async function main() {
  const START = new Date('2026-12-30T00:00:00Z')
  const MAX_DAYS = Math.max(...SLOTS.map(s => s.caps.length)) // 30
  const lastImgs = {}
  let total = 0

  console.log('\n🌊 WELLNESS&VENUE — Seed Dec 30 fresh content')
  console.log('═══════════════════════════════════════════════')
  console.log('Start: 30.12.2026')
  console.log('Caption pools: 09:00=30 · 13:00=30 · 19:00=30 · 21:00=26')
  console.log('No wrap-around — stops when pool exhausted\n')

  for (let d = 0; d < MAX_DAYS; d++) {
    const day = new Date(START)
    day.setUTCDate(day.getUTCDate() + d)

    for (const slot of SLOTS) {
      if (d >= slot.caps.length) continue // stop this slot when captions run out

      const scheduledAt = new Date(day)
      scheduledAt.setUTCHours(slot.utc, 0, 0, 0)

      const media = pick(slot.pool, lastImgs[slot.utc])
      lastImgs[slot.utc] = media
      const isReel = slot.type === 'reel'

      const post = {
        id:          crypto.randomUUID(),
        status:      'approved',
        platforms:   ['instagram', 'facebook'],
        caption:     slot.caps[d],
        videoUrl:    isReel ? media : '',
        imageUrl:    isReel ? '' : media,
        postType:    slot.type,
        scheduledAt: scheduledAt.toISOString(),
        createdAt:   new Date().toISOString(),
      }

      await redis.set(`post:${post.id}`, post)
      await redis.zadd('posts:index', { score: scheduledAt.getTime(), member: post.id })
      total++
    }
  }

  console.log(`✅ Seeded: ${total} posts\n`)
  console.log('Coverage per slot (stops when new content exhausted):')
  for (const slot of SLOTS) {
    const end = new Date(START)
    end.setUTCDate(end.getUTCDate() + slot.caps.length - 1)
    console.log(`  ${slot.label} → ${slot.caps.length} ימים → עוצר ב-${end.toLocaleDateString('he-IL', { timeZone: 'Asia/Jerusalem' })}`)
  }
  console.log('\n⚠️  כשנגמר — תצטרך להוסיף תוכן חדש ל-Redis.')
  console.log()
}

main().catch(console.error)
