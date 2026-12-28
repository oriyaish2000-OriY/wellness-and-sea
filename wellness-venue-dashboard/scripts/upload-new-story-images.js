#!/usr/bin/env node
/**
 * upload-new-story-images.js
 * Uploads new story stills from CONTENT/out/stills/ to R2 bucket wellness-venue/stories/
 *
 * Categorisation:
 *   inst_* + instr_*  → instructor-7.png onward   (all 9 files)
 *   prac_* + pract_*  → practitioner-7.png onward (all 8 files)
 *   venues_*          → venue-owner-7.png onward  (best 10 of 23)
 *
 * Run from wellness-venue-dashboard/:
 *   node scripts/upload-new-story-images.js
 */

const { execSync } = require('child_process')
const path = require('path')
const fs = require('fs')

const STILLS_DIR = path.resolve(__dirname, '../../CONTENT/out/stills')
const BUCKET = 'wellness-venue'
const CDN = 'https://pub-acda276e63404977ae07339dfb0fa2dd.r2.dev/stories'

// Read all files from stills dir
const all = fs.readdirSync(STILLS_DIR).filter(f => f.endsWith('.png'))

// Categorise
const instructorFiles = all
  .filter(f => f.startsWith('inst_') || f.startsWith('instr_'))
  .sort()

const practitionerFiles = all
  .filter(f => f.startsWith('prac_') || f.startsWith('pract_'))
  .sort()

// Pick best 10 venue-owner files: prefer non-mid files first (more finished), then mid
const venueFiles = [
  ...all.filter(f => f.startsWith('venues_') && !f.includes('mid')).sort(),
  ...all.filter(f => f.startsWith('venues_mid')).sort(),
].slice(0, 10)

console.log('\nWELLNESS&VENUE — Upload New Story Images to R2')
console.log('=================================================')
console.log(`Stills directory : ${STILLS_DIR}`)
console.log(`Instructor files : ${instructorFiles.length}  → instructor-7 through instructor-${6 + instructorFiles.length}`)
console.log(`Practitioner files: ${practitionerFiles.length}  → practitioner-7 through practitioner-${6 + practitionerFiles.length}`)
console.log(`Venue-owner files : ${venueFiles.length}  → venue-owner-7 through venue-owner-${6 + venueFiles.length}`)
console.log()

const uploadPlan = []

instructorFiles.forEach((file, i) => {
  const dest = `stories/instructor-${7 + i}.png`
  uploadPlan.push({ src: path.join(STILLS_DIR, file), dest, label: `instructor-${7 + i}`, file })
})

practitionerFiles.forEach((file, i) => {
  const dest = `stories/practitioner-${7 + i}.png`
  uploadPlan.push({ src: path.join(STILLS_DIR, file), dest, label: `practitioner-${7 + i}`, file })
})

venueFiles.forEach((file, i) => {
  const dest = `stories/venue-owner-${7 + i}.png`
  uploadPlan.push({ src: path.join(STILLS_DIR, file), dest, label: `venue-owner-${7 + i}`, file })
})

console.log(`Total uploads planned: ${uploadPlan.length}`)
console.log()

let succeeded = 0
let failed = 0
const urls = []

for (const item of uploadPlan) {
  const srcWin = item.src.replace(/\//g, '\\')
  const cmd = `npx wrangler r2 object put ${BUCKET}/${item.dest} --file "${item.src}" --content-type image/png --remote 2>&1`
  process.stdout.write(`  Uploading ${item.file} → ${item.dest} ... `)
  try {
    const out = execSync(cmd, { cwd: path.resolve(__dirname, '..'), encoding: 'utf8' })
    if (out.includes('Upload complete') || out.includes('put complete') || !out.includes('ERROR')) {
      console.log('OK')
      succeeded++
      urls.push(`${CDN}/${item.dest.replace('stories/', '')}`)
    } else {
      console.log('FAILED')
      console.error('    ', out.trim().split('\n').pop())
      failed++
    }
  } catch (err) {
    console.log('FAILED')
    console.error('    ', err.message.split('\n').pop())
    failed++
  }
}

console.log()
console.log('─'.repeat(60))
console.log(`Succeeded : ${succeeded}`)
console.log(`Failed    : ${failed}`)
console.log()

if (succeeded > 0) {
  console.log('Uploaded CDN URLs:')
  urls.forEach(u => console.log(' ', u))
}

console.log()
console.log('Next step: node scripts/update-story-images.js --dry-run')
