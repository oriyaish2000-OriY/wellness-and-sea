#!/usr/bin/env node
/**
 * seed-30days.js — Wellness&Venue 30-Day Content Calendar
 *
 * Slot assignments (Israel time, UTC+2 winter):
 *   09:00 IL (07:00 UTC) → REEL feed — בעלי עסקים (venue/space owners)
 *   13:00 IL (11:00 UTC) → STORY image — מדריכות (instructors joining platform)
 *   19:00 IL (17:00 UTC) → STORY image — מתאמנות (unique workout experience)
 *   21:00 IL (19:00 UTC) → STORY video — מדריכות (instructor marketing video)
 *
 * Run: node seed-30days.js
 */

require('dotenv').config({ path: '.env.local' })
const { Redis } = require('@upstash/redis')
const { v4: uuidv4 } = require('uuid')

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
})

const BASE = 'https://pub-411b3d73259942d2b6c53d086d543117.r2.dev/wellness-venue'  // bucket 1 (images + old videos)
const BASE2 = 'https://pub-acda276e63404977ae07339dfb0fa2dd.r2.dev'               // bucket 2 (new app videos)

// ── 09:00 — Feed Reel — בעלי עסקים (venue/space owners) ──────────────────────
const FEED_VIDEOS = [
  `${BASE2}/videos/venue-owner-app.mp4`,  // ✦ NEW — אפליקציה אמיתית + מוזיקה (passive income)
  `${BASE}/videos/venue-owner-pro.mp4`,   // רישום מלא עם אנימציה
  `${BASE}/videos/venues-owners.mp4`,      // שיווק בעלי חללים
  `${BASE2}/videos/venue-owner-app.mp4`,  // ✦ NEW — חזרה שנייה
  `${BASE}/videos/space-owner-v2.mp4`,    // גרסה 2 בעלי חלל
  `${BASE}/videos/host-demo.mp4`,         // דמו הוסט
]

const FEED_CAPTIONS = [
  `הפכנו את שעות הבוקר המתות למכונת הכנסות.\n\nמסעדות וחללים שסגורים עד הצהריים — עכשיו מייצרים הכנסה פסיבית של ₪3,000–₪16,000 בחודש.\n\nממלאים טופס אחד. WELLNESS&VENUE עושה את השאר.\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #חללים #הכנסה_פסיבית #מסעדות #בוקר`,
  `בעל מסעדה שפגשנו לפני 3 חודשים סיפר:\n\n"השולחנות היו ריקים עד 12. עכשיו יש שיעור יוגה כל בוקר ועוד ₪16,000 בחודש."\n\nזה לא קסם. זו WELLNESS&VENUE.\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #הכנסה_פסיבית #מסעדות #חללים`,
  `חלל פנוי בבוקר = כסף על השולחן.\n\nמסעדות, סטודיות, גגות, גנים — כל מרחב יכול להיות אולם אימונים פרימיום.\n\nWELLNESS&VENUE מחבר ביניכם לבין המדריכות שמחפשות בדיוק אתכם.\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #חלל #השכרה #הכנסה`,
  `3 צעדים פשוטים:\n\n1️⃣ רשמו את החלל שלכם — 5 דקות\n2️⃣ קבעו שעות וזמינות\n3️⃣ קבלו הכנסה כל בוקר\n\nWELLNESS&VENUE — הפלטפורמה שעושה את זה בשבילכם.\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #עסקים #הכנסה_פסיבית #חלל`,
]

// ── 13:00 — Story image — מדריכות (instructors to join as space renters) ──────
const INSTRUCTOR_IMAGES = Array.from({ length: 6 }, (_, i) =>
  `${BASE}/stories/instructor-${i + 1}.png`
)

const INSTRUCTOR_CAPTIONS = [
  `מדריכות — יש לכן חלל מדהים שמחכה לכן 🌊\n\nהרשמה חינמית, 5 דקות בלבד.\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #מדריכות #יוגה #הצטרפי`,
  `₪200–350 לשיעור. חללים על קו הים.\n\nהגיע הזמן לשדרג את המיקום שבו את מלמדת.\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #מדריכות #פילאטיס #שיעור`,
  `הכנסה מכובדת + חלל מדהים = WELLNESS&VENUE 🌊\n\nהרשמה חינמית, 5 דקות.\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #מדריכות #הכנסה #חלל`,
  `5 דקות להרשמה. 24 שעות לשיעור הראשון.\n\nכל כך פשוט — כל כך שווה.\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #מדריכות #הרשמה #מהיר`,
  `חללים עם נוף לים מחכים לכן 🌊\n\nמצטרפות?\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #מדריכות #נוף #יוגה`,
  `WELLNESS&VENUE — הפלטפורמה שמשנה את תעשיית הוולנס בישראל.\n\nהיי חלק ממנה מהיום.\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #מדריכות #ישראל #פלטפורמה`,
]

// ── 19:00 — Story image — מתאמנות (unique workout experience) ─────────────────
const PRACTITIONER_IMAGES = Array.from({ length: 6 }, (_, i) =>
  `${BASE}/stories/practitioner-${i + 1}.png`
)

const PRACTITIONER_CAPTIONS = [
  `שיעור יוגה שונה מכל מה שהכרת 🌊\n\nחפשי שיעורים ב-WELLNESS&VENUE\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #יוגה #שיעורים #חוויה`,
  `חוויה שתזכרי לכל החיים.\n\nמסעדת חוף. נוף. שיעור יוגה. בוקר מושלם.\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #יוגה #חוויה #בוקר`,
  `פילאטיס עם נוף לים. זה קיים. 🧘\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #פילאטיס #נוף #ישראל`,
  `חווי שיעור שלא ישכח.\n\nחללים ייחודיים • מדריכות מקצועיות • חוויה שלמה.\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #שיעורים #חוויה #ספורט`,
  `בחרי חלל. בחרי חוויה. 🌟\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #יוגה #פילאטיס #בחירה`,
  `הפלטפורמה שמביאה לך שיעורים במקומות שלא ידעת שקיימים.\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #שיעורים #ייחודי #ישראל`,
]

// ── 21:00 — Story video — מדריכות + מטפלות (24h story) ──────────────────────
const STORY_INSTRUCTOR_VIDEOS = [
  `${BASE2}/videos/instructor-app.mp4`,     // ✦ NEW — יוגה, חללים ייחודיים + מוזיקה
  `${BASE}/videos/instructors.mp4`,         // שיווק מדריכות מקורי
  `${BASE2}/videos/practitioner-app.mp4`,   // ✦ NEW — מטפלות, חוויה ייחודית + מוזיקה
  `${BASE}/videos/instructor-v2.mp4`,       // גרסה 2
  `${BASE2}/videos/instructor-app.mp4`,     // ✦ NEW — חזרה שנייה
  `${BASE}/videos/instructor-demo.mp4`,     // דמו מדריכה
]

const STORY_INSTRUCTOR_CAPTIONS = [
  `מדריכות — ככה מתחילים להרוויח 💪\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #מדריכות #הכנסה #יוגה`,
  `המדריכות שלנו מלמדות בחללים הכי יפים בארץ 💫\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #מדריכות #פילאטיס #חלל`,
  `חוויה ייחודית לתלמידים שלך 🌊\n\nחלל שמדרבן ומעורר — לא עוד חדר השכרה.\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #מטפלות #חוויה #וולנס`,
  `₪200–350 לשיעור בחלל על קו הים. אמיתי. 🌊\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #מדריכות #הכנסה #יוגה`,
  `מקום שייתן לשיעור שלך אווירה שלא תשכחו ✨\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #מדריכות #מטפלות #חלל`,
  `הפרקטיס שלך מגיע לחלל מיוחד 🧘\n\nwellness-and-venue.vercel.app\n\n#wellnessvenue #מטפלות #פרקטיס #וולנס`,
]

// ── Date helpers ──────────────────────────────────────────────────────────────

// Israel is UTC+2 (winter standard time)
function toUTC(dateStr, ilHour) {
  const utcHour = ilHour - 2
  return `${dateStr}T${String(utcHour).padStart(2, '0')}:00:00.000Z`
}

function getNext30Days() {
  const days = []
  const now = new Date()
  now.setUTCHours(0, 0, 0, 0)
  now.setUTCDate(now.getUTCDate() + 1) // start tomorrow
  for (let i = 0; i < 30; i++) {
    days.push(now.toISOString().slice(0, 10))
    now.setUTCDate(now.getUTCDate() + 1)
  }
  return days
}

// ── Clear all existing draft/failed posts ─────────────────────────────────────

async function clearDrafts() {
  const ids = await redis.zrange('posts:index', 0, -1)
  let removed = 0
  for (const id of ids) {
    const post = await redis.get(`post:${id}`)
    if (!post) { await redis.zrem('posts:index', id); continue }
    if (post.status !== 'published') {
      await redis.del(`post:${id}`)
      await redis.zrem('posts:index', id)
      removed++
    }
  }
  console.log(`Cleared ${removed} existing draft posts.`)
}

// ── Seed ─────────────────────────────────────────────────────────────────────

async function seed() {
  console.log('\n🌊 WELLNESS&VENUE Seed Script — Revised Schedule')
  console.log('================================================')
  console.log('09:00 → REEL feed   — בעלי עסקים')
  console.log('13:00 → STORY image — מדריכות')
  console.log('19:00 → STORY image — מתאמנות (חוויה ייחודית)')
  console.log('21:00 → STORY video — מדריכות')
  console.log()

  await clearDrafts()

  const days = getNext30Days()
  console.log(`Period: ${days[0]} → ${days[days.length - 1]}`)
  console.log(`Posts:  ${days.length * 4} total (${days.length} days × 4 slots)\n`)

  const now = new Date().toISOString()

  for (let i = 0; i < days.length; i++) {
    const dateStr = days[i]
    const label = new Date(dateStr + 'T00:00:00Z').toLocaleDateString('he-IL', {
      weekday: 'short', day: '2-digit', month: 'short', timeZone: 'UTC',
    })

    // 09:00 IL → REEL feed — בעלי עסקים
    const feedVideo   = FEED_VIDEOS[i % FEED_VIDEOS.length]
    const feedCaption = FEED_CAPTIONS[i % FEED_CAPTIONS.length]
    const feedPost = {
      id: uuidv4(), status: 'draft', platforms: ['instagram', 'facebook'],
      caption: feedCaption, videoUrl: feedVideo, igVideoUrl: feedVideo, imageUrl: '',
      postType: 'reel', scheduledAt: toUTC(dateStr, 9), createdAt: now,
    }
    await redis.set(`post:${feedPost.id}`, feedPost)
    await redis.zadd('posts:index', { score: new Date(feedPost.scheduledAt).getTime(), member: feedPost.id })

    // 13:00 IL → STORY image — מדריכות
    const instrImage   = INSTRUCTOR_IMAGES[i % INSTRUCTOR_IMAGES.length]
    const instrCaption = INSTRUCTOR_CAPTIONS[i % INSTRUCTOR_CAPTIONS.length]
    const instrPost = {
      id: uuidv4(), status: 'draft', platforms: ['instagram', 'facebook'],
      caption: instrCaption, videoUrl: '', imageUrl: instrImage,
      postType: 'story', scheduledAt: toUTC(dateStr, 13), createdAt: now,
    }
    await redis.set(`post:${instrPost.id}`, instrPost)
    await redis.zadd('posts:index', { score: new Date(instrPost.scheduledAt).getTime(), member: instrPost.id })

    // 19:00 IL → STORY image — מתאמנות (חוויה ייחודית)
    const practImage   = PRACTITIONER_IMAGES[i % PRACTITIONER_IMAGES.length]
    const practCaption = PRACTITIONER_CAPTIONS[i % PRACTITIONER_CAPTIONS.length]
    const practPost = {
      id: uuidv4(), status: 'draft', platforms: ['instagram', 'facebook'],
      caption: practCaption, videoUrl: '', imageUrl: practImage,
      postType: 'story', scheduledAt: toUTC(dateStr, 19), createdAt: now,
    }
    await redis.set(`post:${practPost.id}`, practPost)
    await redis.zadd('posts:index', { score: new Date(practPost.scheduledAt).getTime(), member: practPost.id })

    // 21:00 IL → STORY video — מדריכות (24h, disappears)
    const storyVideo   = STORY_INSTRUCTOR_VIDEOS[i % STORY_INSTRUCTOR_VIDEOS.length]
    const storyCaption = STORY_INSTRUCTOR_CAPTIONS[i % STORY_INSTRUCTOR_CAPTIONS.length]
    const storyPost = {
      id: uuidv4(), status: 'draft', platforms: ['instagram', 'facebook'],
      caption: storyCaption, videoUrl: storyVideo, igVideoUrl: storyVideo, imageUrl: '',
      postType: 'story', scheduledAt: toUTC(dateStr, 21), createdAt: now,
    }
    await redis.set(`post:${storyPost.id}`, storyPost)
    await redis.zadd('posts:index', { score: new Date(storyPost.scheduledAt).getTime(), member: storyPost.id })

    process.stdout.write(`  [${label}] REEL 09:00 | STORY-מדריכות 13:00 | STORY-מתאמנות 19:00 | STORY-VIDEO 21:00\n`)
  }

  console.log(`\n✓ Done! Created ${days.length * 4} posts (all 'draft').`)
  console.log('Open: https://wellness-venue-dashboard.vercel.app/')
}

seed().catch((e) => { console.error('Fatal:', e.message); process.exit(1) })
