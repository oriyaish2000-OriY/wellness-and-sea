import type { Post, PublishResult } from './types'

const META_API_VERSION = 'v21.0'
const BASE_URL = `https://graph.facebook.com/${META_API_VERSION}`

const PAGE_ID = process.env.FB_PAGE_ID!
const PAGE_TOKEN = process.env.FB_PAGE_ACCESS_TOKEN!
const IG_USER_ID = process.env.IG_USER_ID!

// ─────────────────────────────────────────────
// Token exchange: User Token → Page Access Token
// Facebook page operations require a Page Token, not a User Token.
// If PAGE_TOKEN is a user token, we exchange it here automatically.
// Cache per process lifetime (Vercel: per warm instance).
// ─────────────────────────────────────────────
let _pageTokenCache: string | null = null

async function getPageToken(): Promise<string> {
  if (_pageTokenCache) return _pageTokenCache

  try {
    const url = new URL(`${BASE_URL}/me/accounts`)
    url.searchParams.set('fields', 'access_token,id,name')
    url.searchParams.set('access_token', PAGE_TOKEN)

    const res = await fetch(url.toString())
    const data = await res.json() as {
      data?: Array<{ id: string; name: string; access_token: string }>
      error?: { message: string }
    }

    if (data.data && data.data.length > 0) {
      const page = data.data.find(p => p.id === PAGE_ID)
      if (page?.access_token) {
        console.log(`[publisher] Exchanged user token → page token for page ${page.name}`)
        _pageTokenCache = page.access_token
        return _pageTokenCache
      }
      // Log available pages for debugging
      console.warn(`[publisher] Page ${PAGE_ID} not found in accounts. Available: ${data.data.map(p => `${p.name}(${p.id})`).join(', ')}`)
    }

    if (data.error) {
      console.warn(`[publisher] Token exchange failed: ${data.error.message}`)
    }
  } catch (err) {
    console.warn('[publisher] Token exchange error:', err instanceof Error ? err.message : err)
  }

  // Fall back to configured token (may be a page token already)
  return PAGE_TOKEN
}

// ─────────────────────────────────────────────
// Facebook Publishers
// ─────────────────────────────────────────────

async function publishFacebookVideo(
  caption: string,
  videoUrl: string,
  token: string
): Promise<{ id?: string; error?: string }> {
  const url = new URL(`${BASE_URL}/${PAGE_ID}/videos`)
  url.searchParams.set('file_url', videoUrl)
  url.searchParams.set('description', caption)
  url.searchParams.set('access_token', token)

  const res = await fetch(url.toString(), { method: 'POST' })
  const data = await res.json()

  if (!res.ok || data.error) {
    const msg = data.error?.message ?? `HTTP ${res.status}`
    return { error: `FB video: ${msg}` }
  }

  return { id: data.id }
}

async function publishFacebookText(
  caption: string,
  token: string,
  imageUrl?: string
): Promise<{ id?: string; error?: string }> {
  const url = new URL(`${BASE_URL}/${PAGE_ID}/feed`)
  url.searchParams.set('message', caption)
  url.searchParams.set('access_token', token)
  if (imageUrl) {
    url.searchParams.set('link', imageUrl)
  }

  const res = await fetch(url.toString(), { method: 'POST' })
  const data = await res.json()

  if (!res.ok || data.error) {
    const msg = data.error?.message ?? `HTTP ${res.status}`
    return { error: `FB post: ${msg}` }
  }

  return { id: data.id }
}

// ─────────────────────────────────────────────
// Instagram Publishers
// ─────────────────────────────────────────────

async function pollIGStatus(
  creationId: string,
  token: string,
  maxAttempts = 40,
  intervalMs = 3000
): Promise<{ ok: boolean; reason: string }> {
  for (let i = 0; i < maxAttempts; i++) {
    const url = new URL(`${BASE_URL}/${creationId}`)
    url.searchParams.set('fields', 'status_code,status')
    url.searchParams.set('access_token', token)

    const res = await fetch(url.toString())
    const data = await res.json()

    if (data.status_code === 'FINISHED') return { ok: true, reason: 'FINISHED' }
    if (data.error) return { ok: false, reason: `API error: ${data.error.message}` }
    if (data.status_code === 'ERROR') return { ok: false, reason: `IG processing ERROR (status: ${data.status ?? 'unknown'})` }

    await new Promise((r) => setTimeout(r, intervalMs))
  }
  return { ok: false, reason: `timed out after ${maxAttempts * intervalMs / 1000}s` }
}

async function publishInstagramReel(
  caption: string,
  videoUrl: string,
  token: string
): Promise<{ id?: string; error?: string }> {
  // Step 1: Create container
  const createUrl = new URL(`${BASE_URL}/${IG_USER_ID}/media`)
  createUrl.searchParams.set('media_type', 'REELS')
  createUrl.searchParams.set('video_url', videoUrl)
  createUrl.searchParams.set('caption', caption)
  createUrl.searchParams.set('access_token', token)

  const createRes = await fetch(createUrl.toString(), { method: 'POST' })
  const createData = await createRes.json()

  if (!createRes.ok || createData.error) {
    const msg = createData.error?.message ?? `HTTP ${createRes.status}`
    return { error: `IG reel create: ${msg}` }
  }

  const creationId: string = createData.id

  // Step 2: Poll until FINISHED
  const { ok: reelOk, reason: reelReason } = await pollIGStatus(creationId, token)
  if (!reelOk) {
    return { error: `IG reel processing failed: ${reelReason}` }
  }

  // Step 3: Publish
  const publishUrl = new URL(`${BASE_URL}/${IG_USER_ID}/media_publish`)
  publishUrl.searchParams.set('creation_id', creationId)
  publishUrl.searchParams.set('access_token', token)

  const publishRes = await fetch(publishUrl.toString(), { method: 'POST' })
  const publishData = await publishRes.json()

  if (!publishRes.ok || publishData.error) {
    const msg = publishData.error?.message ?? `HTTP ${publishRes.status}`
    return { error: `IG reel publish: ${msg}` }
  }

  return { id: publishData.id }
}

async function publishInstagramImage(
  caption: string,
  imageUrl: string,
  token: string
): Promise<{ id?: string; error?: string }> {
  // Step 1: Create container
  const createUrl = new URL(`${BASE_URL}/${IG_USER_ID}/media`)
  createUrl.searchParams.set('image_url', imageUrl)
  createUrl.searchParams.set('caption', caption)
  createUrl.searchParams.set('access_token', token)

  const createRes = await fetch(createUrl.toString(), { method: 'POST' })
  const createData = await createRes.json()

  if (!createRes.ok || createData.error) {
    const msg = createData.error?.message ?? `HTTP ${createRes.status}`
    return { error: `IG image create: ${msg}` }
  }

  const creationId: string = createData.id

  // Step 2: Poll until FINISHED — Instagram needs time to fetch and process
  // the image even for static posts. Skipping this causes "Media ID is not available".
  const { ok: imgOk, reason: imgReason } = await pollIGStatus(creationId, token)
  if (!imgOk) {
    return { error: `IG image processing failed: ${imgReason}` }
  }

  // Step 3: Publish
  const publishUrl = new URL(`${BASE_URL}/${IG_USER_ID}/media_publish`)
  publishUrl.searchParams.set('creation_id', creationId)
  publishUrl.searchParams.set('access_token', token)

  const publishRes = await fetch(publishUrl.toString(), { method: 'POST' })
  const publishData = await publishRes.json()

  if (!publishRes.ok || publishData.error) {
    const msg = publishData.error?.message ?? `HTTP ${publishRes.status}`
    return { error: `IG image publish: ${msg}` }
  }

  return { id: publishData.id }
}

// ─────────────────────────────────────────────
// Story Publishers
// ─────────────────────────────────────────────

/**
 * Upload an image by URL as binary multipart to FB Photos.
 * Returns { photoId, fbCdnUrl } — the FB CDN URL can be used by IG since
 * Meta's servers can always reach their own CDN (fbcdn.net), even when
 * they cannot reach ngrok / localhost URLs.
 */
async function uploadImageToFacebook(
  imageUrl: string,
  token: string
): Promise<{ photoId?: string; fbCdnUrl?: string; error?: string }> {
  // Step 1: Download the image locally
  let imageBuffer: ArrayBuffer
  let contentType = 'image/jpeg'
  try {
    const dlRes = await fetch(imageUrl)
    if (!dlRes.ok) return { error: `image download failed (HTTP ${dlRes.status})` }
    contentType = dlRes.headers.get('content-type') ?? 'image/jpeg'
    imageBuffer = await dlRes.arrayBuffer()
  } catch (e: unknown) {
    return { error: `image download error — ${e instanceof Error ? e.message : String(e)}` }
  }

  // Step 2: Upload to FB Photos as unpublished binary (bypasses URL-fetch by Meta)
  // NOTE: Web API FormData/Blob is unreliable in Next.js server context —
  // construct raw multipart/form-data Buffer to guarantee correct serialization.
  const ext = contentType.includes('png') ? 'png' : 'jpg'
  const boundary = `----WVBoundary${Date.now()}`
  const imgBytes = Buffer.from(new Uint8Array(imageBuffer))
  const bodyParts: Buffer[] = [
    Buffer.from(
      `--${boundary}\r\n` +
      `Content-Disposition: form-data; name="source"; filename="story.${ext}"\r\n` +
      `Content-Type: ${contentType}\r\n\r\n`
    ),
    imgBytes,
    Buffer.from(
      `\r\n--${boundary}\r\n` +
      `Content-Disposition: form-data; name="published"\r\n\r\nfalse` +
      `\r\n--${boundary}\r\n` +
      `Content-Disposition: form-data; name="access_token"\r\n\r\n${token}` +
      `\r\n--${boundary}--\r\n`
    ),
  ]
  const multipartBody = Buffer.concat(bodyParts)

  const uploadRes = await fetch(`${BASE_URL}/${PAGE_ID}/photos`, {
    method: 'POST',
    headers: {
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
    },
    body: multipartBody,
  })
  const uploadData = await uploadRes.json()

  if (!uploadRes.ok || uploadData.error) {
    const msg = uploadData.error?.message ?? `HTTP ${uploadRes.status}`
    return { error: `FB photo upload: ${msg}` }
  }

  const photoId: string = uploadData.id

  // Step 3: Fetch the FB CDN URL from the uploaded photo (for IG use)
  const metaUrl = new URL(`${BASE_URL}/${photoId}`)
  metaUrl.searchParams.set('fields', 'images')
  metaUrl.searchParams.set('access_token', token)

  const metaRes = await fetch(metaUrl.toString())
  const metaData = await metaRes.json()

  // images[] sorted by size desc — take the largest (first)
  const fbCdnUrl: string | undefined = metaData.images?.[0]?.source

  return { photoId, fbCdnUrl }
}

async function publishFacebookStory(
  photoId: string,
  token: string
): Promise<{ id?: string; error?: string }> {
  const storyUrl = new URL(`${BASE_URL}/${PAGE_ID}/photo_stories`)
  storyUrl.searchParams.set('photo_id', photoId)
  storyUrl.searchParams.set('access_token', token)

  const storyRes = await fetch(storyUrl.toString(), { method: 'POST' })
  const storyData = await storyRes.json()

  if (!storyRes.ok || storyData.error) {
    const msg = storyData.error?.message ?? `HTTP ${storyRes.status}`
    return { error: `FB story: ${msg}` }
  }

  return { id: storyData.post_id ?? storyData.id }
}

async function publishInstagramStory(
  imageUrl: string,   // direct public URL (R2 CDN — IG servers can reach it)
  token: string
): Promise<{ id?: string; error?: string }> {
  // Step 1: Create IG story container — use the R2 URL directly
  const createUrl = new URL(`${BASE_URL}/${IG_USER_ID}/media`)
  createUrl.searchParams.set('image_url', imageUrl)
  createUrl.searchParams.set('media_type', 'STORIES')
  createUrl.searchParams.set('access_token', token)

  const createRes = await fetch(createUrl.toString(), { method: 'POST' })
  const createData = await createRes.json()

  if (!createRes.ok || createData.error) {
    const msg = createData.error?.message ?? `HTTP ${createRes.status}`
    return { error: `IG story create: ${msg}` }
  }

  const creationId: string = createData.id

  // Step 2: Poll until FINISHED
  const { ok: imgOk, reason: imgReason } = await pollIGStatus(creationId, token)
  if (!imgOk) {
    return { error: `IG story processing failed: ${imgReason}` }
  }

  // Step 3: Publish to Stories
  const publishUrl = new URL(`${BASE_URL}/${IG_USER_ID}/media_publish`)
  publishUrl.searchParams.set('creation_id', creationId)
  publishUrl.searchParams.set('access_token', token)

  const publishRes = await fetch(publishUrl.toString(), { method: 'POST' })
  const publishData = await publishRes.json()

  if (!publishRes.ok || publishData.error) {
    const msg = publishData.error?.message ?? `HTTP ${publishRes.status}`
    return { error: `IG story publish: ${msg}` }
  }

  return { id: publishData.id }
}

// ─────────────────────────────────────────────
// Video Story Publishers
// ─────────────────────────────────────────────

async function publishFacebookVideoStory(
  videoUrl: string,
  token: string
): Promise<{ id?: string; error?: string }> {
  // Step 1: Start upload session
  const startBody = new URLSearchParams()
  startBody.set('upload_phase', 'start')
  startBody.set('access_token', token)

  const startRes = await fetch(`${BASE_URL}/${PAGE_ID}/video_stories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: startBody.toString(),
  })
  const startData = await startRes.json()

  if (!startRes.ok || startData.error) {
    const msg = startData.error?.message ?? `HTTP ${startRes.status}`
    return { error: `FB video story start: ${msg}` }
  }

  const { video_id, upload_url } = startData as { video_id: string; upload_url: string }
  if (!video_id || !upload_url) {
    return { error: 'FB video story: missing video_id or upload_url from start response' }
  }

  // Step 2: Download video from URL and stream to Facebook upload endpoint
  let videoBuffer: ArrayBuffer
  try {
    const dlRes = await fetch(videoUrl)
    if (!dlRes.ok) return { error: `FB video story: failed to download video (${dlRes.status})` }
    videoBuffer = await dlRes.arrayBuffer()
  } catch (e: unknown) {
    return { error: `FB video story: download error — ${e instanceof Error ? e.message : String(e)}` }
  }

  const uploadRes = await fetch(upload_url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'video/mp4',
      offset: '0',
      file_size: String(videoBuffer.byteLength),
    },
    body: videoBuffer,
  })

  if (!uploadRes.ok) {
    const uploadBody = await uploadRes.text().catch(() => '')
    return { error: `FB video story upload: HTTP ${uploadRes.status} — ${uploadBody.slice(0, 200)}` }
  }

  // Step 3: Finish and publish
  const finishBody = new URLSearchParams()
  finishBody.set('upload_phase', 'finish')
  finishBody.set('video_id', video_id)
  finishBody.set('video_state', 'PUBLISHED')
  finishBody.set('access_token', token)

  const finishRes = await fetch(`${BASE_URL}/${PAGE_ID}/video_stories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: finishBody.toString(),
  })
  const finishData = await finishRes.json()

  if (!finishRes.ok || finishData.error) {
    const msg = finishData.error?.message ?? `HTTP ${finishRes.status}`
    return { error: `FB video story finish: ${msg}` }
  }

  return { id: finishData.post_id ?? finishData.id ?? video_id }
}

async function publishInstagramVideoStory(
  videoUrl: string,
  token: string
): Promise<{ id?: string; error?: string }> {
  // Step 1: Create story container with video
  const createUrl = new URL(`${BASE_URL}/${IG_USER_ID}/media`)
  createUrl.searchParams.set('media_type', 'STORIES')
  createUrl.searchParams.set('video_url', videoUrl)
  createUrl.searchParams.set('access_token', token)

  const createRes = await fetch(createUrl.toString(), { method: 'POST' })
  const createData = await createRes.json()

  if (!createRes.ok || createData.error) {
    const msg = createData.error?.message ?? `HTTP ${createRes.status}`
    return { error: `IG video story create: ${msg}` }
  }

  const creationId: string = createData.id

  // Step 2: Poll until FINISHED (video processing)
  const { ok: vidOk, reason: vidReason } = await pollIGStatus(creationId, token)
  if (!vidOk) {
    return { error: `IG video story processing failed: ${vidReason}` }
  }

  // Step 3: Publish
  const publishUrl = new URL(`${BASE_URL}/${IG_USER_ID}/media_publish`)
  publishUrl.searchParams.set('creation_id', creationId)
  publishUrl.searchParams.set('access_token', token)

  const publishRes = await fetch(publishUrl.toString(), { method: 'POST' })
  const publishData = await publishRes.json()

  if (!publishRes.ok || publishData.error) {
    const msg = publishData.error?.message ?? `HTTP ${publishRes.status}`
    return { error: `IG video story publish: ${msg}` }
  }

  return { id: publishData.id }
}

// ─────────────────────────────────────────────
// Main publish function
// ─────────────────────────────────────────────

export async function publishPost(post: Post): Promise<PublishResult> {
  const result: PublishResult = {}
  const errors: string[] = []

  // Resolve the correct Page Access Token once (auto-exchanges user token → page token)
  const token = await getPageToken()

  const hasFB    = post.platforms.includes('facebook')
  const hasIG    = post.platforms.includes('instagram')
  const hasVideo = Boolean(post.videoUrl)
  const hasImage = Boolean(post.imageUrl)
  const isStory  = post.postType === 'story'

  // igVideoUrl: use IG-specific video when available, otherwise fall back to videoUrl
  const igVideo  = post.igVideoUrl || post.videoUrl

  // ── Video Story path ──────────────────────────────────────────
  if (isStory && hasVideo) {
    if (hasFB) {
      const fb = await publishFacebookVideoStory(post.videoUrl!, token)
      if (fb.error) errors.push(fb.error)
      else result.fbPostId = fb.id
    }
    if (hasIG) {
      const ig = await publishInstagramVideoStory(igVideo!, token)
      if (ig.error) errors.push(ig.error)
      else result.igPostId = ig.id
    }
    if (errors.length > 0) result.error = errors.join(' | ')
    return result
  }

  // ── Image Story path ──────────────────────────────────────────
  if (isStory && hasImage) {
    // FB and IG are independent — a failure on one must NOT block the other.

    // Facebook: upload photo → get photo_id → post as story
    // Requires a Page Access Token. If token is a user token this will fail;
    // IG path continues regardless.
    if (hasFB) {
      const { photoId, error: uploadErr } = await uploadImageToFacebook(post.imageUrl!, token)
      if (uploadErr || !photoId) {
        errors.push(`FB story skipped (photo upload failed): ${uploadErr}`)
      } else {
        const fb = await publishFacebookStory(photoId, token)
        if (fb.error) errors.push(fb.error)
        else result.fbPostId = fb.id
      }
    }

    // Instagram: post directly from public R2 URL — no FB upload needed.
    // IG Graph API fetches the image from the CDN URL server-to-server.
    if (hasIG) {
      const ig = await publishInstagramStory(post.imageUrl!, token)
      if (ig.error) errors.push(ig.error)
      else result.igPostId = ig.id
    }

    // Report as success if at least IG published (FB may have failed)
    const anySuccess = Boolean(result.fbPostId || result.igPostId)
    if (errors.length > 0) result.error = errors.join(' | ')
    if (!anySuccess) return result   // total failure
    return result
  }

  // ── Feed / Reel path ──────────────────────────────────────────
  if (hasFB) {
    if (hasVideo) {
      const fb = await publishFacebookVideo(post.caption, post.videoUrl!, token)
      if (fb.error) errors.push(fb.error)
      else result.fbPostId = fb.id
    } else if (hasImage) {
      const fb = await publishFacebookText(post.caption, token, post.imageUrl)
      if (fb.error) errors.push(fb.error)
      else result.fbPostId = fb.id
    } else {
      const fb = await publishFacebookText(post.caption, token)
      if (fb.error) errors.push(fb.error)
      else result.fbPostId = fb.id
    }
  }

  if (hasIG) {
    if (hasVideo) {
      const ig = await publishInstagramReel(post.caption, igVideo!, token)
      if (ig.error) errors.push(ig.error)
      else result.igPostId = ig.id
    } else if (hasImage) {
      const ig = await publishInstagramImage(post.caption, post.imageUrl!, token)
      if (ig.error) errors.push(ig.error)
      else result.igPostId = ig.id
    } else {
      errors.push('Instagram requires an image or video URL')
    }
  }

  if (errors.length > 0) {
    result.error = errors.join(' | ')
  }

  return result
}
