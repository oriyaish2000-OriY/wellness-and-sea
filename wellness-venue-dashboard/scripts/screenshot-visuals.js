#!/usr/bin/env node
/**
 * screenshot-visuals.js
 * Screenshots every slide from all 4 HTML visual files,
 * then uploads new images to Cloudflare R2.
 *
 * Output:
 *   instructor-7..16.png   (1080×1920) from visual-1300.html
 *   practitioner-7..16.png (1080×1920) from visual-1900.html
 *   venue-owner-7..11.png  (1080×1920) from visual-2100.html
 *   feed-1..10.png         (1080×1080) from visual-0900.html (Facebook feed)
 *
 * Run from wellness-venue-dashboard/:
 *   node scripts/screenshot-visuals.js
 */

require('dotenv').config({ path: '.env.local' })
const puppeteer  = require('puppeteer')
const path       = require('path')
const fs         = require('fs')
const { execSync } = require('child_process')

const TMP = path.join(__dirname, '..', 'tmp', 'screenshots')
fs.mkdirSync(TMP, { recursive: true })

const FILES = [
  {
    html:    'visual-1300.html',
    slides:  10,
    prefix:  'instructor',
    startAt: 7,         // existing pool ends at 6
    w: 1080, h: 1920,
  },
  {
    html:    'visual-1900.html',
    slides:  10,
    prefix:  'practitioner',
    startAt: 7,
    w: 1080, h: 1920,
  },
  {
    html:    'visual-2100.html',
    slides:  5,
    prefix:  'venue-owner',
    startAt: 7,
    w: 1080, h: 1920,
  },
  {
    html:    'visual-0900.html',
    slides:  10,
    prefix:  'feed',
    startAt: 1,
    w: 1080, h: 1080,
  },
]

async function screenshotFile(browser, cfg) {
  const htmlPath = path.resolve(__dirname, '..', 'public', 'social', cfg.html)
  const url = `file:///${htmlPath.replace(/\\/g, '/')}`

  const page = await browser.newPage()
  await page.setViewport({ width: cfg.w, height: cfg.h, deviceScaleFactor: 1 })
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 })

  // Wait for fonts
  await page.evaluate(() => document.fonts.ready)

  const saved = []
  for (let i = 0; i < cfg.slides; i++) {
    // Navigate to slide i (0-indexed)
    await page.evaluate(idx => {
      if (typeof go === 'function') go(idx)
    }, i)
    await new Promise(r => setTimeout(r, 300)) // let animations settle

    const canvas = await page.$('#cv')
    if (!canvas) { console.warn(`  ⚠ no #cv on slide ${i}`); continue }

    const filename = `${cfg.prefix}-${cfg.startAt + i}.png`
    const outPath  = path.join(TMP, filename)
    await canvas.screenshot({ path: outPath, type: 'png' })
    saved.push({ filename, outPath })
    console.log(`  ✓ ${filename}`)
  }

  await page.close()
  return saved
}

async function uploadToR2(files) {
  console.log('\n📤 Uploading to R2...')
  for (const { filename, outPath } of files) {
    const r2Key = `wellness-venue/stories/${filename}`
    try {
      execSync(
        `npx wrangler r2 object put ${r2Key} --file="${outPath}" --content-type="image/png" --remote`,
        { stdio: 'pipe', cwd: path.resolve(__dirname, '..') }
      )
      console.log(`  ✓ r2: stories/${filename}`)
    } catch (e) {
      console.error(`  ✗ FAILED ${filename}: ${e.message.split('\n')[0]}`)
    }
  }
}

async function main() {
  console.log('\n🎨 WELLNESS&VENUE — Screenshot Visual Templates')
  console.log('═══════════════════════════════════════════════')

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security'],
  })

  const allFiles = []

  for (const cfg of FILES) {
    console.log(`\n📄 ${cfg.html} (${cfg.slides} slides, ${cfg.w}×${cfg.h})`)
    const saved = await screenshotFile(browser, cfg)
    allFiles.push(...saved)
  }

  await browser.close()

  console.log(`\n✅ Screenshots saved to tmp/screenshots/ (${allFiles.length} files)`)

  await uploadToR2(allFiles)

  // Print pool sizes for seed script update
  console.log('\n📊 Updated pool sizes:')
  console.log('  instructor:   16 images (was 6)')
  console.log('  practitioner: 16 images (was 6)')
  console.log('  venue-owner:  11 images (was 6)')
  console.log('  feed:         10 images (new, for Facebook feed posts)')
  console.log('\n👉 Update INST_POOL/PRAC_POOL/VOWN_POOL counts in seed-refresh.js')
}

main().catch(err => { console.error(err); process.exit(1) })
