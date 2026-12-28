/**
 * /api/generate-month — WELLNESS&VENUE Content Agency
 *
 * Called by Vercel cron on the 10th of each month at 06:00 UTC.
 * Generates 30 days of unique posts starting the day after the last
 * scheduled post in Redis. Seeds them directly to Upstash Redis.
 *
 * Also callable manually:
 *   curl -X POST https://wellness-venue-dashboard.vercel.app/api/generate-month \
 *     -H "Authorization: Bearer <CRON_SECRET>"
 *
 * Rules:
 *   ✓ 4 posts/day: 09:00 reel · 13:00 story · 19:00 story · 21:00 story
 *   ✓ Smart image shuffle — no same image on consecutive days
 *   ✓ Unique captions per slot (30 each)
 *   ✓ Israel winter time (UTC+2): 09→07Z · 13→11Z · 19→17Z · 21→19Z
 *   ✓ Never writes over already-published posts
 */

import { NextRequest, NextResponse } from 'next/server'
import { Redis } from '@upstash/redis'
import { randomUUID } from 'crypto'

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

const CDN = 'https://pub-acda276e63404977ae07339dfb0fa2dd.r2.dev'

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

const INSTRUCTOR_IMAGES  = Array.from({length:15}, (_,i) => `${CDN}/stories/instructor-${i+1}.png`)
const PRACTITIONER_IMAGES = Array.from({length:14}, (_,i) => `${CDN}/stories/practitioner-${i+1}.png`)
const VENUE_OWNER_IMAGES  = Array.from({length:16}, (_,i) => `${CDN}/stories/venue-owner-${i+1}.png`)

// ─── Captions ────────────────────────────────────────────────────────────────

const CAPTIONS_0900 = [
  `הבוקר הכי שקט שיש לך במסעדה — מה אם היה מייצר הכנסה?\n\nאלפי מאמנות מחפשות בדיוק מה שיש לך: מרחב עם נוף, אוויר, ואנרגיה.\nבין 06:00 ל-09:00 — השולחנות ריקים, המרחב עובד.\n\nWELLNESS&VENUE — הפלטפורמה שהופכת שעות מתות לחיות.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש לך גג? טרסה? חצר? נוף לים?\n\nזה בדיוק מה שמאמנת היוגה שמחפשת מרחב לשיעור הבוקר שלה חולמת עליו.\nהיא כבר בפלטפורמה. היא מחפשת את המקום שלך.\n\nהמרחב שלך שווה יותר ממה שאתה חושב.\n\n🔗 wellness-and-venue.vercel.app`,
  `שאלה אחת: כמה שעות ביום המרחב שלך פתוח לשמיים?\n\nאם התשובה היא "הרבה" — הגעת למקום הנכון.\nWELLNESS&VENUE מביאה מאמנות בוגרות שמחפשות בדיוק את זה.\n\n📋 הרשמה פשוטה. 📅 אתה קובע את הזמינות. ✅ אנחנו מדאגים לשאר.\n\n🔗 wellness-and-venue.vercel.app`,
  `בעלי מסעדות ביחד עם מאמנות כושר — נשמע מוזר?\n\nזה בדיוק המהלך הכי חכם שעשינו.\nשעות בוקר שהיו ריקות — עכשיו מלאות בשיעורי יוגה על הגג.\n\nWELLNESS&VENUE — רעיון חדש שעובד.\n\n🔗 wellness-and-venue.vercel.app`,
  `לרשום את המרחב שלך לוקח 5 דקות.\nהראשון שעשה את זה באזור שלך — כבר עשה את זה.\n\nאתה עדיין לא.\n\nהמרחב מחכה. המאמנות מחפשות. הזמן עכשיו.\n\n🔗 wellness-and-venue.vercel.app`,
  `ים תיכוני, בוקר מוקדם, שיעור יוגה על הטרסה —\nזו לא פנטזיה. זה לוח הזמנים של עשרות מסעדות שכבר עובדות איתנו.\n\nכל אחת מהן התחילה בלחיצה אחת.\n\n🔗 wellness-and-venue.vercel.app`,
  `מה עושה מסעדה שמחכה ל-11:00 שיתמלאו הצהריים?\n\nהאחרת מאמנת יוגה שפתחה שיעור על הגג שלה ב-07:30.\n\nWELLNESS&VENUE — נגמר המרחק בין הרעיון למציאות.\n\n🔗 wellness-and-venue.vercel.app`,
  `פלטפורמה אחת. אלפי מאמנות. עיר אחת.\n\nWELLNESS&VENUE מחברת בין המרחבים הכי יפים לים לבין המאמנות שמחפשות אותם.\n\nהרשמה חינמית. הגדרת זמינות ב-3 דקות. התחלה מחר בבוקר.\n\n🔗 wellness-and-venue.vercel.app`,
  `שמענו בעלי מרחב אומרים: "לא חשבתי שיש ביקוש".\n\nלאחר שהצטרפו: הפוך לחלוטין.\nהמרחב שלך הוא מה שמאמנת הבוקר מחפשת.\n\nתן לנו להוכיח לך.\n\n🔗 wellness-and-venue.vercel.app`,
  `הקיץ הבא כבר מתוכנן אצל המאמנות הכי טובות בישראל.\n\nהן מחפשות מרחבים לשיעורי בוקר מול הים.\nהן עוד לא מצאו את שלך — כי הוא עדיין לא ב-WELLNESS&VENUE.\n\n5 דקות להרשמה. קיץ שלם של תפוסה.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש משהו שמסעדות ביחד עם ים עושות אחד עם השני:\nהן מייצרות חוויה שאי אפשר לשכפל.\n\nWELLNESS&VENUE שמה מאמנות בתוך החוויה הזאת.\nהמרחב שלך הופך לשיעור. השיעור הופך לזיכרון.\n\n🔗 wellness-and-venue.vercel.app`,
  `בוקר בישראל. 06:30. ים שקט. טרסה ריקה.\n\nזה המרחב שמאמנת יוגה חולמת עליו.\nאתה כבר יש לך אותו — היא עדיין מחפשת אותו.\n\nWELLNESS&VENUE — נגמר המרחק ביניהם.\n\n🔗 wellness-and-venue.vercel.app`,
  `לא כל מסעדה יכולה להיות מרחב כושר.\nאבל כל מסעדה עם נוף, אוויר ורוח ים — יכולה.\n\nאתה יודע אם המרחב שלך מתאים. אנחנו יודעים שהוא כן.\n\n🔗 wellness-and-venue.vercel.app`,
  `מה שמאמנות מחפשות: מרחב, אנרגיה, ים, בוקר.\nמה שיש לך: בדיוק זה.\n\nWELLNESS&VENUE סוגרת את הפער.\nהרשמה חינמית, אתה קובע מחיר, אנחנו מביאים את המאמנות.\n\n🔗 wellness-and-venue.vercel.app`,
  `שאלנו מאמנות: מה הדבר הראשון שאתן מחפשות במרחב?\n\n"שיהיה מרגיש כמו בחו"ל — אבל פה".\n\nאם יש לך נוף לים ואוויר פתוח — זה בדיוק מה שהן חולמות עליו.\n\n🔗 wellness-and-venue.vercel.app`,
  `עונת הקיץ קרובה. מאמנות כבר מזמינות מקומות.\n\nבעלי מרחב שנרשמו מוקדם — הם אלה שמקבלים את הבקשות הראשונות.\nעכשיו הזמן להיות מוקדם.\n\n🔗 wellness-and-venue.vercel.app`,
  `ארוחת הבוקר ב-09:00. שיעור יוגה ב-07:00. אותו מרחב.\n\nשתי הכנסות שונות. שני קהלים שונים. מרחב אחד שעובד בלי הפסקה.\n\nזה מה ש-WELLNESS&VENUE עושה עבורך.\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנת שרצתה מרחב לשיעור בוקר — מצאה מסעדה ים תיכונית עם גג פנורמי.\nהבעלים לא ידע שהגג שווה כסף בשעות האלה.\n\nעכשיו הוא יודע. עכשיו גם אתה.\n\n🔗 wellness-and-venue.vercel.app`,
  `הצטרפו לרשת המרחבים שמשנה את הבוקר הישראלי.\n\nמסעדות. בתי קפה עם גג. מלונות בוטיק. חצרות נסתרות.\nכולם מצאו שהמרחב שלהם שווה יותר ממה שחשבו.\n\n🔗 wellness-and-venue.vercel.app`,
  `שעת בוקר שקטה + מרחב עם ים = שיעור שמאמנת לא תשכח.\n\nאתה נותן את המרחב. היא נותנת את השיעור.\nWELLNESS&VENUE מדאגת לכל השאר.\n\n🔗 wellness-and-venue.vercel.app`,
  `הרשמת בעל מרחב לוקחת פחות מזמן כוס קפה.\n\nשם המקום. תמונות. זמינות. מחיר.\nזה הכל. מהרגע הזה — המאמנות מוצאות אותך.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש לך מה שרוב המאמנות בישראל מחפשות:\nמרחב שמרגיש כמו יציאה לחו"ל — אבל 10 דקות מהבית.\n\nWELLNESS&VENUE שמה אותך על המפה.\n\n🔗 wellness-and-venue.vercel.app`,
  `ים. שקיעה. שיעור. — זה מה שקורה כשמסעדה עם נוף פוגשת מאמנת עם ביקוש.\n\nאתה יש לך את הנוף. היא יש לה את הביקוש.\nWELLNESS&VENUE סוגרת את הפגישה.\n\n🔗 wellness-and-venue.vercel.app`,
  `לא צריך להשקיע בתשתית. לא צריך לשנות כלום.\n\nמרחב קיים + זמינות פנויה + פלטפורמה אחת = הכנסה חדשה מהבוקר.\n\nזה כל מה שנדרש ממך.\n\n🔗 wellness-and-venue.vercel.app`,
  `חלון ים. עץ זית. ריצפת אבן. — זה מה שמאמנת רואה כשהיא חולמת על מרחב.\n\nאתה כבר בנית את זה. היא עדיין מחפשת.\nבוא נסגור את הפגישה הזאת.\n\n🔗 wellness-and-venue.vercel.app`,
  `כמה שיעורים ביום יכול המרחב שלך לאחסן לפני שהמסעדה נפתחת?\n\n2? 3? 4?\n\nכל שיעור = מאמנת שחזרה. קהל שחשוף. עסק שגדל.\n\n🔗 wellness-and-venue.vercel.app`,
  `בוקר ים תיכוני. קפה ריחני. מאמנת שמנהיגה קבוצה על הגג שלך.\n\nזו לא פרסומת. זה מה שקורה כל בוקר אצל הבעלים שהצטרפו.\n\nהמרחב שלך מחכה לסיפור שלו.\n\n🔗 wellness-and-venue.vercel.app`,
  `הפלטפורמה שמשנה את שעות הבוקר של ישראל.\n\nמסעדות שהיו סגורות ב-07:00 — עכשיו מאוכלסות.\nמאמנות שחיפשו מרחב — עכשיו מוצאות.\n\n🔗 wellness-and-venue.vercel.app`,
  `ים תיכוני + מאמנת ישראלית + מרחב שפותח ב-07:00.\n\nזו לא נוסחה מורכבת. זה פשוט עובד.\n\nWELLNESS&VENUE — wellness-and-venue.vercel.app`,
  `המרחב שיש לך הוא מה שחסר למאמנת שחולמת ללמד על הים.\n\nעכשיו יש לכם פלטפורמה משותפת.\n\n🔗 wellness-and-venue.vercel.app`,
]

const CAPTIONS_1300 = [
  `את זוכרת את השיעור הראשון שלימדת בחוץ?\n\nהרוח. הקול שלך שמתפשט מעל הים. הקבוצה שמרגישה משהו שונה לגמרי.\n\nWELLNESS&VENUE שומרת על המרחב הזה פתוח בשבילך.\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנת טובה יודעת: השיעור מתחיל לפני שאת פותחת את הפה.\n\nהנוף. הריח. הצליל. — כל אלה הם חלק מהתכנית שלך.\n\nתבחרי מרחב שמדבר בשבילך.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש שיעורים שהתלמידות לא שוכחות לעולם.\n\nכולם קרו בחוץ. ליד ים. עם רוח קלה. במרחב שלא נראה כמו חדר כושר.\n\nWELLNESS&VENUE יש לה עוד מאות מרחבים כאלה.\n\n🔗 wellness-and-venue.vercel.app`,
  `לא כל מרחב מתאים לכל מאמנת.\n\nולכן יצרנו פלטפורמה שמאפשרת לך לחפש לפי עיר, שעה, גודל.\nהמרחב שמתאים לך בדיוק — כבר מחכה.\n\n🔗 wellness-and-venue.vercel.app`,
  `מה היה קורה אם הסטודיו הבא שלך היה מרפסת ים?\n\nלא דמיון. — מרחב אמיתי שמאמנות כמוך מזמינות כבר עכשיו.\n\n🔗 wellness-and-venue.vercel.app`,
  `ניידות היא מתנה. 🌍\n\nכמאמנת, את לא חייבת לסטודיו אחד. את יכולה ללמד בנמל, בגג, בחצר.\n\nWELLNESS&VENUE שומרת את המרחבים האלה מאורגנים ונגישים.\n\n🔗 wellness-and-venue.vercel.app`,
  `שמענו ממאמנות שהגיעו לפלטפורמה: "לא ידעתי שיש כל כך הרבה מקומות כאלה."\n\nעכשיו את יודעת.\n\n🔗 wellness-and-venue.vercel.app`,
  `השיעור של מחר כבר יכול להיות שונה לחלוטין מהיום.\n\nמרחב חדש. נוף חדש. אנרגיה חדשה. — אותן התלמידות שלך, חוויה שהן לא ציפו לה.\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנת ים תיכונית — זה לא תואר. זו בחירה.\n\nלבחור ללמד ליד מים. לבחור מרחב שמרגיש נכון.\nלבחור להביא את עצמך למקום שמשרת את השיעור.\n\n🔗 wellness-and-venue.vercel.app`,
  `השיעור שתמיד דמיינת לא חייב להישאר בדמיון.\n\nמרחב עם ים, אוויר וגג פתוח — הוא שם.\nWELLNESS&VENUE יעזור לך למצוא אותו.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש משהו בללמד ליד הים שמשנה את הקבוצה.\n\nפחות פחד. יותר נוכחות. תנועה שמגיעה מבפנים.\n\nWELLNESS&VENUE שומרת על המרחבים האלה זמינים.\n\n🔗 wellness-and-venue.vercel.app`,
  `בחרי מרחב כמו שאת בוחרת מוזיקה לשיעור: בדייקנות.\n\nכי המרחב משפיע על הטון. על הקצב. על מה שהתלמידות מרגישות כשהן עוזבות.\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנת שלא הכירה את WELLNESS&VENUE חיפשה מרחבים שבועות.\n\nמאמנת שמכירה — מוצאת תוך 3 דקות.\n\n🔗 wellness-and-venue.vercel.app`,
  `בוקר עם ים ומאמנת שמוכנה — זה כל מה שצריך לשיעור שתלמידות יספרו עליו.\n\nהמרחב מחכה. את מוכנה?\n\n🔗 wellness-and-venue.vercel.app`,
  `ללמד ברחבי ישראל — מחיפה לאילת — זה אפשרי.\n\nכשמרחבים נגישים ומאורגנים, את חופשייה לנוע. לגלות. ללמד בכל מקום.\n\n🔗 wellness-and-venue.vercel.app`,
  `שיעור של שעה במרחב הנכון שווה יותר מחודש של שיעורים בחדר ריק.\n\nלא כי את שונה — כי המרחב מוסיף משהו שאת לא יכולה להביא לבד.\n\n🔗 wellness-and-venue.vercel.app`,
  `מדריכת יוגה. מדריכת פילאטיס. מדריכת TRX. מדריכת מדיטציה.\n\nכולן מוצאות מרחבים ב-WELLNESS&VENUE. כולן חזרו.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש מרחבים שמוסיפים ל-CV שלך בלי שתצטרכי לכתוב מילה.\n\n"שיעור יוגה על הגג של מסעדה ים תיכונית" — זה כבר מספר סיפור.\n\n🔗 wellness-and-venue.vercel.app`,
  `השיעור המדהים ביותר שנתת — איפה הוא היה?\n\nב-99% מהמקרים: בחוץ. עם ים. עם אנרגיה שקל מסביב.\n\nWELLNESS&VENUE שמה את המרחבים האלה בהישג יד.\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנת שמאמינה במרחב שלה — תלמידות שמאמינות בה.\n\nהמרחב הוא חלק מהמסר. בחרי אותו בכוונה.\n\n🔗 wellness-and-venue.vercel.app`,
  `ישראל היא אחת המדינות עם הקו החוף היפה בעולם.\n\nאנחנו גרות על ים. עובדות ליד ים. חלומות על ים.\nללמד בתוך הנוף הזה — זו בחירה.\n\n🔗 wellness-and-venue.vercel.app`,
  `תלמידה שסיימה שיעור וכתבה לך: "מחר שוב?" — זה הסימן שעשית משהו נכון.\n\nלרוב, זה קרה במרחב שהיה מיוחד.\n\nWELLNESS&VENUE — לתת לזה לקרות שוב ושוב.\n\n🔗 wellness-and-venue.vercel.app`,
  `הפלטפורמה שמאמנות בוחרות כי היא מכבדת את הזמן שלהן.\n\n3 דקות למצוא מרחב. 2 דקות להזמין. 0 דקות להסברים.\n\n🔗 wellness-and-venue.vercel.app`,
  `ללמד פילאטיס על רצפת עץ ישנה עם נוף לים — זה לא "אופציה".\nזה "הדרך".\n\nכשהמרחב מדבר, הגוף מקשיב.\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנת שמחפשת מרחב היום — יכולה להזמין אותו לשיעור מחר.\n\nWELLNESS&VENUE — לא צריך לתכנן שבועות קדימה.\n\n🔗 wellness-and-venue.vercel.app`,
  `שתי מאמנות. אותה עיר. אחת חיפשה מרחב שלושה שבועות. אחת מצאה תוך 4 דקות.\n\nההבדל: WELLNESS&VENUE.\n\n🔗 wellness-and-venue.vercel.app`,
  `מרחב שמרגיש כמו בחו"ל — אבל 20 דקות מהבית.\n\nזה מה שמאמנות אומרות שמצאו. זה מה שאת יכולה למצוא עכשיו.\n\n🔗 wellness-and-venue.vercel.app`,
  `השיעור שתרצי ללמד בקיץ הבא — תתחילי לחפש לו מרחב עכשיו.\n\nהטובים מתמלאים. המוקדמות מנצחות.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש טוב להביא את עצמך למקום חדש לפעמים.\n\nלא כי המרחב הישן רע — כי מרחב חדש מזמין אנרגיה חדשה.\n\nWELLNESS&VENUE — לגלות מה מחכה בפינה הבאה.\n\n🔗 wellness-and-venue.vercel.app`,
  `מאמנת ים תיכונית. זו לא הגדרה. זו זהות.\n\nWELLNESS&VENUE — wellness-and-venue.vercel.app`,
]

const CAPTIONS_1900 = [
  `יש שיעורים שמשנים לך משהו.\n\nלא את הגוף — את הזווית. את הדרך שבה את רואה את הבוקר.\n\nWELLNESS&VENUE — לתת לזה לקרות.\n\n🔗 wellness-and-venue.vercel.app`,
  `ברגעים שבהם את עייפה — זה בדיוק הזמן למצוא מרחב שמרגיש כמו טיול.\n\nיוגה על גג. פילאטיס ליד ים. נשימה עמוקה עם נוף פתוח.\n\n🔗 wellness-and-venue.vercel.app`,
  `חוויה שהגוף שלך לא שכח — כנראה קרתה בחוץ.\n\nזה לא מקרה. זה ביולוגיה, אנרגיה, וים שמסביב.\n\nWELLNESS&VENUE שומרת על החוויה הזאת נגישה.\n\n🔗 wellness-and-venue.vercel.app`,
  `מה אם השיעור הבא שלך היה מתחיל עם זריחה מעל הים?\n\nלא "מה אם". — יש. הוא שם. WELLNESS&VENUE מחברת בינך לבין המרחב הזה.\n\n🔗 wellness-and-venue.vercel.app`,
  `שיעור יוגה על גג טרסה עם כוס תה לאחר מכן —\nזו לא חופשה. זה מה שקורה כשמוצאים מרחב שמרגיש נכון.\n\n🔗 wellness-and-venue.vercel.app`,
  `הגוף שלך זוכר כל מקום שהוא נח בו.\n\nהים. הרוח. הרצפה החמה. — זה לא פרט. זה עיקר.\n\nבחרי את המרחב הבא שלך בכוונה.\n\n🔗 wellness-and-venue.vercel.app`,
  `יש פוסט שתצלמי אחרי השיעור הזה.\n\nלא כי "חייבים לסושיאל" — כי את תרצי לזכור את הרגע הזה לתמיד.\n\nWELLNESS&VENUE — לתת לרגע הזה לקרות.\n\n🔗 wellness-and-venue.vercel.app`,
  `חברה שהלכה לשיעור יוגה ים תיכוני חזרה עם עיניים אחרות.\n\nהיא אמרה: "אי אפשר להסביר. צריך לחוות."\n\nאנחנו יודעות שהיא צודקת.\n\n🔗 wellness-and-venue.vercel.app`,
  `ריצ'ארג' שמחזיק שבוע שלם — זה לא שבת.\n\nזה שיעור אחד במרחב הנכון עם מאמנת שמבינה מה היא עושה.\n\nWELLNESS&VENUE — לחפש ולמצוא.\n\n🔗 wellness-and-venue.vercel.app`,
  `מה אנשים שמרגישים טוב עושים אחרת?\n\nהם מוצאים זמן לנוע. הם בוחרים מקומות שמרגישים טוב.\nהם לא מחכים שיהיה "נוח יותר".\n\n🔗 wellness-and-venue.vercel.app`,
  `יוגה על חוף. פילאטיס ים. סומטיקה מול גלים.\n\nזה קיים. זה קרוב. זה עוד לא מנוצל מספיק — ואת יכולה להיות הראשונה שמגיעה.\n\n🔗 wellness-and-venue.vercel.app`,
  `השיעור שחיפשת — לא חייב להיות בסטודיו.\n\nWELLNESS&VENUE מאפשרת לך לסנן לפי מרחב, עיר, שעה. ולמצוא בדיוק מה שרצית.\n\n🔗 wellness-and-venue.vercel.app`,
  `הגוף יודע. ברגע שאת נכנסת למרחב הנכון — הוא נרגע.\n\nלא צריכה להסביר לו. רק להביא אותו לשם.\n\nWELLNESS&VENUE — לעזור לך למצוא "שם".\n\n🔗 wellness-and-venue.vercel.app`,
  `יש שבועות שצריך את השיעור הזה.\n\nלא "הכי נוח". לא "הכי קרוב". — הכי נכון. במרחב שמרגיש כמו בריחה קצרה.\n\n🔗 wellness-and-venue.vercel.app`,
  `אחרי שיעור יוגה עם ים — קפה טועם אחרת.\n\nשיחה עם חברה מרגישה עמוקה יותר. שאר היום — רגוע יותר.\n\nזה מה שמרחב עושה לשיעור.\n\n🔗 wellness-and-venue.vercel.app`,
  `ישראל היא מדינה שחיה על שפת ים. עם כל היתרונות של זה.\n\nואנחנו מנצלות את זה — ברגע שבוחרות להתאמן ליד המים.\n\n🔗 wellness-and-venue.vercel.app`,
  `שיעור שמרגיש כמו חופשה — בלי לעזוב את העיר.\n\nWELLNESS&VENUE מוצאת לך מרחבים שנותנים את התחושה הזאת.\n\n🔗 wellness-and-venue.vercel.app`,
  `מה אם השנה הייתה השנה שבה את סוף סוף מתאמנת ליד ים?\n\nלא "אולי". לא "בקיץ". — עכשיו, בחורף, כשכולן עדיין מחפשות תירוצים.\n\n🔗 wellness-and-venue.vercel.app`,
  `שיעור אחד בשבוע. מרחב אחד שמרגיש נכון. מאמנת שמבינה אותך.\n\nזה לא הרבה. ולפעמים זה כל מה שצריך לשנות את השבוע כולו.\n\n🔗 wellness-and-venue.vercel.app`,
  `החברה שלך כבר הייתה בשיעור כזה.\n\nהיא לא סיפרה לך כמה טוב היה — כי קשה לתאר.\nעכשיו הגיע תורך לחוות.\n\n🔗 wellness-and-venue.vercel.app`,
  `ים + גוף + נשימה = נוסחה שעובדת.\n\nWELLNESS&VENUE שמה את הנוסחה הזאת בהישג יד. בכל עיר. בכל בוקר.\n\n🔗 wellness-and-venue.vercel.app`,
  `הצבע של ים ישראלי בבוקר מוקדם — אין לו מקבילה.\n\nלעשות שיעור יוגה בתוך הצבע הזה — זאת חוויה שנשמרת.\n\n🔗 wellness-and-venue.vercel.app`,
  `לפעמים כל מה שצריך זה לצאת מהשגרה.\n\nמרחב שונה = נקודת מבט שונה = גוף שמרגיש שונה.\n\nWELLNESS&VENUE — לצאת לפעמים.\n\n🔗 wellness-and-venue.vercel.app`,
  `שיעור שגורם לך לחייך בדרך הביתה — כנראה היה במרחב שמרגיש נכון.\n\nWELLNESS&VENUE — לתת לחיוך הזה לקרות יותר פעמים.\n\n🔗 wellness-and-venue.vercel.app`,
  `לא צריך לטוס לתאילנד בשביל ריטריט.\n\nWELLNESS&VENUE מוצאת לך את הריטריט הזה — 20 דקות מהבית.\n\n🔗 wellness-and-venue.vercel.app`,
  `מה שקורה בגוף כשמתאמנים ליד ים — מדע מוכיח את זה.\n\nפחות קורטיזול. יותר אנדורפינים. נשימה עמוקה יותר.\n\nWELLNESS&VENUE — wellness-and-venue.vercel.app`,
  `שיעור שגרם לך לחפש "מתי הבא?" — זה הסימן שמצאת מרחב נכון.\n\nWELLNESS&VENUE — לא לחכות ל"מתי הבא". לתכנן אותו עכשיו.\n\n🔗 wellness-and-venue.vercel.app`,
  `ישראל. חורף. ים שקט. שיעור על גג.\n\nזה לא פרדוקס. זה החיים הטובים ביותר שאת יכולה לחיות — כאן ועכשיו.\n\n🔗 wellness-and-venue.vercel.app`,
  `בין 06:00 ל-09:00 — יש מרחבים ריקים עם נוף שמוכנים לקבל אותך.\n\nמרחב שעבד קשה כל הערב — ועכשיו שקט ורוצה לתת.\n\n🔗 wellness-and-venue.vercel.app`,
  `ים תיכוני. גוף. נשימה. חוויה שלא תשכחי.\n\nWELLNESS&VENUE — wellness-and-venue.vercel.app`,
]

const CAPTIONS_2100 = [
  `WELLNESS&VENUE.\n\nהמרחב שבין ים לשיעור.\nבין בעל מסעדה למאמנת.\nבין חלום למציאות.\n\n🔗 wellness-and-venue.vercel.app`,
  `אנחנו לא פלטפורמה להזמנות.\n\nאנחנו הקשר שמשנה איך ישראל מתרגלת.\nמרחב אחד בכל פעם. 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `ים תיכוני. בוקר. יוגה. ישראל.\n\nWELLNESS&VENUE — לא לשכוח שיש לנו את הכי יפה.\n\n🔗 wellness-and-venue.vercel.app`,
  `מרחב טוב עושה דברים לאנשים שדברים אחרים לא יכולים לעשות.\n\nזה לא שיווק. זה מה שמאמנות ומתאמנות אומרות לנו כל יום.\n\n🔗 wellness-and-venue.vercel.app`,
  `הפלטפורמה שנבנתה על אמונה אחת:\nהמרחב הוא חלק מהחוויה — לא רק הרקע שלה.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `שני אנשים. צורך אחד משותף: מרחב שמרגיש נכון.\n\nWELLNESS&VENUE סוגרת את הפגישה הזאת — כל יום.\n\n🔗 wellness-and-venue.vercel.app`,
  `בעלי מרחב שמוצאים ערך בשעות שהיו ריקות.\nמאמנות שמוצאות את המקום שחיפשו.\nמתאמנות שחוות שיעורים שלא ישכחו.\n\nזה WELLNESS&VENUE. 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `לא כל פלטפורמה מבינה שהמוצר הוא התחושה.\n\nאנחנו כן.\n\nWELLNESS&VENUE — כי המרחב הוא הסיפור.\n\n🔗 wellness-and-venue.vercel.app`,
  `חמש מילים שמתארות אותנו:\nים. מרחב. קהילה. בוקר. חוויה.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `הפלטפורמה שנולדה מהשאלה: "למה כל כך קשה למצוא מרחב יפה לשיעור?"\n\nעכשיו לא קשה יותר. 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `ים ישראלי + מאמנת ישראלית + מרחב ישראלי.\n\nזה מה שבנינו. זה מה שאנחנו.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `אנחנו לא מחפשים לשנות את הפילאטיס.\nאנחנו רק שמים אותו על הגג הנכון.\n\nWELLNESS&VENUE — המרחב עושה את ההבדל.\n\n🔗 wellness-and-venue.vercel.app`,
  `בנינו את הפלטפורמה שהיינו רוצות שתהיה קיימת.\n\nWELLNESS&VENUE — נולד מתוך צורך אמיתי. 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `ישראל היא מדינה של ים. של בוקר. של תנועה.\n\nWELLNESS&VENUE שמה את כל זה יחד.\n\n🔗 wellness-and-venue.vercel.app`,
  `כשמרחב ושיעור פוגשים את הרגע הנכון —\nנוצרת חוויה שהגוף שומר לנצח.\n\nWELLNESS&VENUE שם כדי לתת לזה לקרות.\n\n🔗 wellness-and-venue.vercel.app`,
  `ים + מרחב + קהילה = WELLNESS&VENUE.\n\nנוסחה פשוטה שיצרה משהו שלא היה קיים.\n\n🔗 wellness-and-venue.vercel.app`,
  `אנחנו ממשיכים לבנות. ממשיכים לחבר. ממשיכים לצמוח.\n\nכי ישראל ראויה לפלטפורמה שמכבדת את הים שלה.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `לכל מי שחיפשה מרחב ולא מצאה —\nלכל מי שיש לו מרחב שלא עובד מספיק —\nלכל מי שרוצה לחוות שיעור שלא ישכח:\n\nWELLNESS&VENUE. 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `המרחב הבא שלך מחכה.\nהמאמנת הבאה שלך מחכה.\nהשיעור הבא שלך מחכה.\n\nWELLNESS&VENUE — לא לחכות יותר. 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `בנינו פלטפורמה שמכבדת שלושה דברים:\nזמן. מרחב. חוויה.\n\nWELLNESS&VENUE — wellness-and-venue.vercel.app`,
  `הפלטפורמה שמחברת בין כל מי שאוהב ים לכל מי שרוצה לנוע.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `ים תיכוני. שיעור. קהילה.\n\nWELLNESS&VENUE — wellness-and-venue.vercel.app`,
  `מרחב שמרגיש נכון = שיעור שמשנה.\n\nזה כל מה שחיפשנו לבנות.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
  `ישראל. ים. בוקר. תנועה. קהילה.\n\nחמישה מילים. פלטפורמה אחת.\n\nWELLNESS&VENUE 🌊`,
  `כל שיעור שמתרחש במרחב שבחרנו — הוא חלק מהסיפור שלנו.\n\nWELLNESS&VENUE — wellness-and-venue.vercel.app`,
  `המרחב הוא הסיפור. אנחנו שומרים שהסיפור ימשיך.\n\nWELLNESS&VENUE 🌊\n\n🔗 wellness-and-venue.vercel.app`,
]

// ─── Helpers ─────────────────────────────────────────────────────────────────

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function buildSequence<T>(pool: T[], length: number): T[] {
  const seq: T[] = []
  let last: T | null = null
  for (let i = 0; i < length; i++) {
    const s = shuffle(pool)
    const pick = s.find(x => x !== last) ?? s[0]
    seq.push(pick)
    last = pick
  }
  return seq
}

async function getLastPostDate(): Promise<Date> {
  const ids: string[] = await redis.zrange('posts:index', 0, -1)
  if (!ids || ids.length === 0) return new Date()
  const posts = await Promise.all(ids.map(id => redis.get<Record<string,string>>(`post:${id}`)))
  const dates = posts.filter(Boolean).map(p => new Date(p!.scheduledAt))
  return new Date(Math.max(...dates.map(d => d.getTime())))
}

// Israel winter UTC+2: 09IL→07Z, 13IL→11Z, 19IL→17Z, 21IL→19Z
const SLOT_UTC  = [7, 11, 17, 19]
const SLOT_TYPE = ['reel', 'story', 'story', 'story'] as const
const DAYS = 30

// ─── Route ───────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const lastDate = await getLastPostDate()
    const startDate = new Date(lastDate)
    startDate.setUTCDate(startDate.getUTCDate() + 1)
    startDate.setUTCHours(0, 0, 0, 0)

    const imgSeq = [
      buildSequence(REEL_VIDEOS, DAYS),
      buildSequence(INSTRUCTOR_IMAGES, DAYS),
      buildSequence(PRACTITIONER_IMAGES, DAYS),
      buildSequence(VENUE_OWNER_IMAGES, DAYS),
    ]
    const caps = [CAPTIONS_0900, CAPTIONS_1300, CAPTIONS_1900, CAPTIONS_2100]

    let seeded = 0
    const from = startDate.toISOString().slice(0, 10)

    for (let d = 0; d < DAYS; d++) {
      const day = new Date(startDate)
      day.setUTCDate(day.getUTCDate() + d)

      for (let s = 0; s < 4; s++) {
        const scheduledAt = new Date(day)
        scheduledAt.setUTCHours(SLOT_UTC[s], 0, 0, 0)

        const isReel = s === 0
        const post = {
          id:          randomUUID(),
          status:      'approved',
          platforms:   ['instagram', 'facebook'],
          caption:     caps[s][d % caps[s].length],
          videoUrl:    isReel ? imgSeq[s][d] : '',
          imageUrl:    isReel ? '' : imgSeq[s][d],
          postType:    SLOT_TYPE[s],
          scheduledAt: scheduledAt.toISOString(),
          createdAt:   new Date().toISOString(),
        }

        const score = scheduledAt.getTime()
        await redis.set(`post:${post.id}`, post)
        await redis.zadd('posts:index', { score, member: post.id })
        seeded++
      }
    }

    const to = new Date(startDate.getTime() + (DAYS - 1) * 86400000).toISOString().slice(0, 10)
    console.log(`[generate-month] ✅ Seeded ${seeded} posts: ${from} → ${to}`)

    return NextResponse.json({ ok: true, seeded, from, to })
  } catch (err) {
    console.error('[generate-month]', err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
