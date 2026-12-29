#!/usr/bin/env node
/**
 * update-story-images.js — Assign targeted story images to Redis posts
 *
 * Strategy (by UTC hour → Israel time):
 *   UTC 11 (13:00 IL) → venue-owner stories (B2B, afternoon scroll)
 *   UTC 17 (19:00 IL) → instructor stories (evening, find spaces)
 *   UTC 19 (21:00 IL) → practitioner stories (evening, wellness spaces)
 *   UTC 21 (23:00 IL) → instructor stories fallback
 *
 * Run from wellness-venue-dashboard/:
 *   node scripts/update-story-images.js           (live)
 *   node scripts/update-story-images.js --dry-run (preview only)
 */
require('dotenv').config({ path: '.env.local' })
const { Redis } = require('@upstash/redis')

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
})

const DRY_RUN = process.argv.includes('--dry-run')

const CDN = 'https://pub-acda276e63404977ae07339dfb0fa2dd.r2.dev/stories'

// 2026-12-29: reverted to original 6 — stills were raw Remotion frames (blank gradients)
const VENUE_OWNER_STORIES  = Array.from({ length: 6 }, (_, i) => `${CDN}/venue-owner-${i + 1}.png`)
const INSTRUCTOR_STORIES   = Array.from({ length: 6 }, (_, i) => `${CDN}/instructor-${i + 1}.png`)
const PRACTITIONER_STORIES = Array.from({ length: 6 }, (_, i) => `${CDN}/practitioner-${i + 1}.png`)

const IL_TZ = 'Asia/Jerusalem'

function ilTime(iso) {
  return new Date(iso).toLocaleString('he-IL', {
    timeZone: IL_TZ, dateStyle: 'short', timeStyle: 'short',
  })
}

function utcHour(iso) {
  return new Date(iso).getUTCHours()
}

function slotPool(post) {
  if (post.postType !== 'story') return null
  const h = utcHour(post.scheduledAt)
  if (h === 11) return { pool: VENUE_OWNER_STORIES, label: '🏖️  venue-owner' }
  if (h === 17) return { pool: INSTRUCTOR_STORIES,  label: '🧘 instructor' }
  if (h === 19) return { pool: PRACTITIONER_STORIES, label: '🌿 practitioner' }
  if (h === 21) return { pool: INSTRUCTOR_STORIES,  label: '🧘 instructor' }
  return null
}

async function main() {
  console.log('\n🌊 WELLNESS&VENUE — Update Story Images (Audience-Targeted)')
  console.log('=============================================================')
  if (DRY_RUN) console.log('⚠  DRY RUN — no changes will be written\n')

  const ids = await redis.zrange('posts:index', 0, -1)
  if (!ids || ids.length === 0) { console.log('No posts found.'); return }

  const pipeline = redis.pipeline()
  for (const id of ids) pipeline.get(`post:${id}`)
  const results = await pipeline.exec()

  const posts = results
    .filter(r => r && typeof r === 'object' && !Array.isArray(r))
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))

  console.log(`Total posts: ${posts.length}`)

  // Separate counters per pool
  const idx = { venue: 0, instructor: 0, practitioner: 0 }
  let updated = 0, skipped = 0

  for (const post of posts) {
    const slot = slotPool(post)
    if (!slot) { skipped++; continue }

    let poolKey
    if (slot.pool === VENUE_OWNER_STORIES) poolKey = 'venue'
    else if (slot.pool === INSTRUCTOR_STORIES) poolKey = 'instructor'
    else poolKey = 'practitioner'

    const newUrl = slot.pool[idx[poolKey] % slot.pool.length]
    idx[poolKey]++

    const oldName = (post.imageUrl || post.igImageUrl || '').split('/').pop() || '(none)'
    const newName = newUrl.split('/').pop()

    console.log(`${slot.label}  [${ilTime(post.scheduledAt)}]  ${oldName} → ${newName}`)

    if (!DRY_RUN) {
      await redis.set(`post:${post.id}`, {
        ...post,
        imageUrl: newUrl,
        igImageUrl: newUrl,
        fbImageUrl: newUrl,
      })
    }
    updated++
  }

  console.log(`\n${'─'.repeat(60)}`)
  console.log(`Total posts scanned : ${posts.length}`)
  console.log(`${DRY_RUN ? 'Would update' : 'Updated'}        : ${updated}`)
  console.log(`Skipped (non-story) : ${skipped}`)
  console.log(`Venue-owner pool    : ${VENUE_OWNER_STORIES.length} images [1-16] (13:00 IL)`)
  console.log(`Instructor pool     : ${INSTRUCTOR_STORIES.length} images [1-15] (19:00 + 23:00 IL)`)
  console.log(`Practitioner pool   : ${PRACTITIONER_STORIES.length} images [1-14] (21:00 IL)`)

  if (DRY_RUN && updated > 0) console.log('\n👆 Re-run without --dry-run to apply.')
  else if (!DRY_RUN && updated > 0) console.log('\n✅ All story images updated — audience-targeted rotation active.')
  console.log()
}

main().catch(console.error)
