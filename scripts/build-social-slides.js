const fs = require('fs');

const src = fs.readFileSync('C:/Users/Pc/projects/Wellnes&sea/public/social/gen-instructor.html', 'utf8');
const fontFaces = src.match(/@font-face\s*\{[\s\S]*?\}/g);
const fontBlock = fontFaces.join('\n');

const logoHTML = `      <div class="logo">
        <div class="logo-circle">
          <svg width="68" height="62" viewBox="0 0 68 62" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M34 8 L35.2 11.6 L39 11.6 L36.2 13.8 L37.2 17.4 L34 15.4 L30.8 17.4 L31.8 13.8 L29 11.6 L32.8 11.6 Z" fill="rgba(245,240,232,0.85)"/>
            <path d="M10 36 Q18.5 29 27 36 Q35.5 43 44 36 Q52.5 29 59 34" stroke="#F5F0E8" stroke-width="2" fill="none" stroke-linecap="round"/>
            <path d="M10 44 Q18.5 37 27 44 Q35.5 51 44 44 Q52.5 37 59 42" stroke="#F5F0E8" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0.55"/>
          </svg>
        </div>
        <div class="logo-name">
          <div class="logo-wellness">WELLNESS</div>
          <div class="logo-venue-row"><span class="logo-amp">&amp;</span>VENUE</div>
        </div>
        <div class="logo-tagline">חללים לתנועה</div>
      </div>`;

const css = `
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Heebo', sans-serif; background: #000; width: 1080px; }
.slide { display: none; width: 1080px; height: 1920px; position: relative; overflow: hidden; background: linear-gradient(145deg, #094E4C 0%, #0C5C57 20%, #0F6860 45%, #147268 70%, #1A7B6E 100%); flex-direction: column; align-items: center; justify-content: space-between; padding: 100px 90px 100px; direction: rtl; }
.slide.active { display: flex; }
.slide::before { content: ''; position: absolute; bottom: -100px; left: 50%; transform: translateX(-50%); width: 900px; height: 600px; border-radius: 50%; background: radial-gradient(circle, rgba(200,120,64,0.09) 0%, transparent 65%); pointer-events: none; }
.logo { display: flex; flex-direction: column; align-items: center; gap: 20px; position: relative; z-index: 10; flex-shrink: 0; }
.logo-circle { width: 108px; height: 108px; border: 1.5px solid rgba(255,255,255,0.45); border-radius: 50%; display: flex; align-items: center; justify-content: center; }
.logo-name { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.logo-wellness { font-family: Georgia, serif; font-size: 30px; font-weight: 700; color: #F5F0E8; letter-spacing: 7px; text-transform: uppercase; line-height: 1; }
.logo-venue-row { display: flex; align-items: center; font-family: Georgia, serif; font-size: 26px; font-weight: 300; color: #F5F0E8; letter-spacing: 5px; line-height: 1; }
.logo-amp { color: #C87840; font-style: italic; font-size: 28px; font-weight: 400; letter-spacing: 0; }
.logo-tagline { font-size: 20px; font-weight: 300; color: rgba(245,240,232,0.55); letter-spacing: 3px; margin-top: 4px; }
.sep-line { display: flex; align-items: center; gap: 18px; width: 80%; flex-shrink: 0; position: relative; z-index: 10; }
.sep-line::before, .sep-line::after { content: ''; flex: 1; height: 1px; background: rgba(255,255,255,0.15); }
.sep-diamond { width: 7px; height: 7px; background: #C87840; transform: rotate(45deg); flex-shrink: 0; }
.content { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; position: relative; z-index: 10; gap: 44px; padding: 40px 0; }
.headline { font-size: 112px; font-weight: 900; color: #F5F0E8; line-height: 1.1; text-align: center; white-space: pre-line; }
.divider { display: flex; align-items: center; gap: 20px; width: 70%; }
.divider::before { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, rgba(200,120,64,0.6)); }
.divider::after { content: ''; flex: 1; height: 1px; background: linear-gradient(90deg, rgba(200,120,64,0.6), transparent); }
.divider-gem { width: 8px; height: 8px; background: #C87840; transform: rotate(45deg); flex-shrink: 0; }
.subtitle { font-size: 36px; font-weight: 400; color: rgba(245,240,232,0.82); line-height: 1.6; text-align: center; max-width: 860px; }
.bottom { display: flex; flex-direction: column; align-items: center; gap: 28px; position: relative; z-index: 10; flex-shrink: 0; }
.badge { background: #C87840; color: #fff; font-size: 28px; font-weight: 700; padding: 20px 64px; border-radius: 60px; letter-spacing: 1px; }
.url-footer { font-size: 22px; font-weight: 300; color: rgba(245,240,232,0.45); letter-spacing: 1.5px; direction: ltr; }
`;

function makeSlide(h, s, b) {
  return `    <div class="slide">
${logoHTML}
      <div class="sep-line"><div class="sep-diamond"></div></div>
      <div class="content">
        <div class="headline">${h}</div>
        <div class="divider"><div class="divider-gem"></div></div>
        <div class="subtitle">${s}</div>
      </div>
      <div class="bottom">
        <div class="badge">${b}</div>
        <div class="url-footer">wellness-and-venue.vercel.app</div>
      </div>
    </div>`;
}

const script = `  <script>
(function() {
  var n = parseInt(new URLSearchParams(location.search).get('slide') || '1');
  var slides = document.querySelectorAll('.slide');
  var idx = Math.max(0, Math.min(n - 1, slides.length - 1));
  if (slides[idx]) slides[idx].classList.add('active');
})();
  </script>`;

function buildHtml(title, slides) {
  return `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
${fontBlock}
${css}
  </style>
</head>
<body>
${slides.map(d => makeSlide(d.h, d.s, d.b)).join('\n')}
${script}
</body>
</html>`;
}

// INSTRUCTOR SLIDES (16)
const instructorSlides = [
  { h: 'דמיינת פעם ללמד\nעם שמש\nעל הים?', s: 'הפלטפורמה שהופכת את החלום לפגישה בלוח שנה', b: 'WELLNESS&amp;VENUE' },
  { h: 'כמה זמן\nלקח לך\nלמצוא\nמרחב?', s: 'אצלנו: 3 דקות. חיפוש → בחירה → הזמנה', b: '3 דקות' },
  { h: 'את לא\nלבד\nבבוקר.', s: 'עשרות מאמנות כמוך פותחות שיעור מול הים כל בוקר', b: 'קהילת בוקר' },
  { h: 'כל שבוע\nמרחב\nחדש.', s: 'מקומות שרוב המאמנות עוד לא גילו', b: 'Discovery' },
  { h: 'הגעת.\nהכל\nמסודר.', s: 'מרחב מאומת. ביקורות אמיתיות. ביטול מוגן.', b: 'אמינות מלאה' },
  { h: 'מרפסת.\nגג.\nחוף.', s: 'שיעור פילאטיס על גג? יוגה על טרסה? הנה מה שיש לנו', b: 'את בוחרת' },
  { h: 'הפרופיל\nשלך עובד\nבשבילך.', s: 'כרטיס הביקור החדש שלך — 24/7', b: 'פרופיל פעיל' },
  { h: '6:07\nבבוקר.\nהים שקט.', s: 'התלמידות על המזרנות. זו הסיבה שבחרת במקצוע הזה.', b: 'הרגע שמשנה' },
  { h: 'כסף\nבלי\nדרמות.', s: 'פתרנו את אי-הודאות הכספית שמדריכות שונאות', b: 'שקיפות מלאה' },
  { h: 'את הבוס\nשל\nעצמך.', s: 'שעות, סגנון, מרחב — הכל בשליטתך', b: 'אוטונומיה' },
  { h: 'הים\nמחכה.\nהשיעור\nמתחיל.', s: 'WELLNESS&amp;VENUE — הפלטפורמה לחללי wellness', b: 'הצטרפי עכשיו' },
  { h: 'חיפשת\nמרחב\nעם אנרגיה.', s: 'מסעדות חוף. גגות ים. גנים פרטיים. גלריות.', b: 'מרחבים עם נשמה' },
  { h: 'מדריכת\nיוגה\nעצמאית?', s: 'הפלטפורמה שמכבדת את הזמן שלך ואת הסגנון שלך', b: 'חופש מלא' },
  { h: 'זרמי\nבמרחב\nהנכון.', s: 'כשהמרחב נכון — השיעור נכון. הקבוצה מרגישה את זה.', b: 'זרימה' },
  { h: 'ישראל\nקו חוף\nמדהים.', s: 'ללמד בתוך הנוף הזה — זו בחירה שאת יכולה לעשות מחר', b: 'הצטרפי' },
  { h: 'wellness-\nand-venue.\nvercel.app', s: 'הרשמי חינם. תמצאי את המרחב שלך.', b: '5 דקות להרשמה' },
];

fs.writeFileSync('C:/Users/Pc/projects/Wellnes&sea/public/social/gen-instructor.html', buildHtml('WELLNESS&VENUE — Instructor Slides', instructorSlides), 'utf8');
const iSize = fs.statSync('C:/Users/Pc/projects/Wellnes&sea/public/social/gen-instructor.html').size;
console.log('gen-instructor.html written:', iSize, 'bytes (' + instructorSlides.length + ' slides)');

// PRACTITIONER SLIDES (16)
const practSlides = [
  { h: 'מה אם השיעור הבא\nהיה על טרסה\nעם נוף לים?', s: 'חוויה שהגוף שלך לא ישכח', b: 'WELLNESS&amp;VENUE' },
  { h: 'המסעדה\nהכי יפה\nבת\u05F4א…', s: 'פתוחה לשיעורי יוגה בבוקר. ידעת?', b: 'Discovery' },
  { h: 'אני לא\nאדם\nשל בוקר.', s: 'עד שהתחלתי לתרגל שם. יש מקומות שמשנים את זה.', b: 'מוזמנת' },
  { h: 'שבוע שעבר:\nגג בנמל.\nהשבוע: טרסה.', s: 'השבוע הבא — ?', b: 'כל שבוע' },
  { h: 'משהו\nבשיעורי\nהבוקר האלה.', s: 'אולי זה האור. אולי זה הים. בואי תגלי.', b: 'קהילה' },
  { h: 'הפרופיל\nמספר לך הכל —\nלפני שהגעת.', s: 'הסמכות, הסגנון, הדירוגים. בחרי בביטחון.', b: 'אמינות' },
  { h: 'מחר\nבבוקר.\nיוגה עם ים.', s: 'זמינות מיידית. wellness-and-venue.vercel.app', b: 'הזמיני עכשיו' },
  { h: 'שיעור\nבחדר סגור:\n60 דקות.', s: 'על טרסה עם ים: חוויה שנשארת.', b: 'ההבדל' },
  { h: 'חברה\nשלחה לי\nאת הלינק.', s: '\u05D4\u05EA\u05E4\u05E1\u05D9\u05E7\u05D9 \u05DC\u05EA\u05E8\u05D2\u05DC \u05D1\u05D7\u05D3\u05E8.\u05F4 \u05D4\u05D9\u05D0 \u05E6\u05D3\u05E7\u05D4.', b: 'FOMO' },
  { h: 'ריטריט\nיוגה:\nאלפי ₪.', s: '\u05D1\u05D9\u05D5\u05DD \u05D2\u05F3 \u05D1\u05D1\u05D5\u05E7\u05E8 \u05E2\u05DC \u05D4\u05D7\u05D5\u05E3: \u05D4\u05E4\u05EA\u05E2\u05D4.', b: 'ערך' },
  { h: 'כי יוגה\nעם נוף לים\nהיא לא\nאותה יוגה.', s: 'הגוף יודע. הנפש מרגישה.', b: 'WELLNESS&amp;VENUE' },
  { h: 'הים.\nהגוף.\nהנשמה.', s: 'שלושתם ביחד — שעה אחת בבוקר משנה את כל היום', b: 'חיבור' },
  { h: '30 דקות\nמהבית.\nעולם אחר.', s: 'זה מה שמרחב נכון + מדריכה טובה עושים לשיעור', b: 'חוויה' },
  { h: 'בוקר\nים תיכוני.\nקפה. תרגול.', s: 'השגרה שמרפאת — מתחילה בבחירה', b: 'שגרה' },
  { h: 'שיעור\nשתרצי\nלצלם.', s: 'לא כדי לפרסם. כדי לזכור. זה מה שמחכה לך.', b: 'חוויה' },
  { h: 'מצאי\nאת החלל\nשלך.', s: 'wellness-and-venue.vercel.app — הרשמי בחינם', b: 'הצטרפי' },
];

fs.writeFileSync('C:/Users/Pc/projects/Wellnes&sea/public/social/gen-practitioner.html', buildHtml('WELLNESS&VENUE — Practitioner Slides', practSlides), 'utf8');
const pSize = fs.statSync('C:/Users/Pc/projects/Wellnes&sea/public/social/gen-practitioner.html').size;
console.log('gen-practitioner.html written:', pSize, 'bytes (' + practSlides.length + ' slides)');
