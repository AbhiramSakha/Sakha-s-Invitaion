import { useEffect, useState } from 'react'
import { Muxer, ArrayBufferTarget } from 'mp4-muxer'

/* ---------- local storage for photos / songs added in the Studio ---------- */
const KEY = 'wedding-media-v1'
const empty = { bride: null, groom: null, couple: null, extras: [], gods: [], songs: [] }
const load = () => {
  try { return { ...empty, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return { ...empty } }
}
export function saveMedia(next) {
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { return false }
  window.dispatchEvent(new Event('media-change'))
  return true
}
export function useMedia() {
  const [m, setM] = useState(load)
  useEffect(() => {
    const f = () => setM(load())
    window.addEventListener('media-change', f)
    return () => window.removeEventListener('media-change', f)
  }, [])
  return m
}
export function useHash() {
  const [h, setH] = useState(location.hash)
  useEffect(() => {
    const f = () => setH(location.hash)
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return h
}

/* Studio opens with the #studio hash, so refreshing never gives a 404 on static hosting.
   The old /studio path still works if it is already open. */
const isStudio = () => location.hash === '#studio' || location.pathname.replace(/\/+$/, '').endsWith('/studio')
export function useIsStudio() {
  const [v, setV] = useState(isStudio)
  useEffect(() => {
    const f = () => setV(isStudio())
    ;['hashchange', 'popstate', 'studio-nav'].forEach((e) => window.addEventListener(e, f))
    return () => ['hashchange', 'popstate', 'studio-nav'].forEach((e) => window.removeEventListener(e, f))
  }, [])
  return v
}
export function openStudio() {
  history.pushState(null, '', location.pathname + location.search + '#studio')
  window.dispatchEvent(new Event('studio-nav'))
  window.scrollTo(0, 0)
}
export function closeStudio() {
  const base = location.pathname.replace(/\/studio\/?$/, '/') || '/'
  history.pushState(null, '', base + location.search)
  window.dispatchEvent(new Event('studio-nav'))
}

/* ---------- images ---------- */
export const loadImg = (src) => new Promise((res, rej) => {
  const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src
})
export async function resizeFile(file, max = 2000) {
  const url = URL.createObjectURL(file)
  const img = await loadImg(url)
  const k = Math.min(1, max / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'
  g.drawImage(img, 0, 0, c.width, c.height)
  URL.revokeObjectURL(url)
  return c.toDataURL('image/jpeg', 0.92)
}
// Shrink a photo to fit inside the video frame right away (keeps memory small, important on phones)
export function fitImage(img, W, H) {
  const k = Math.min(1, W / img.width, H / img.height)
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k))
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'
  x.drawImage(img, 0, 0, c.width, c.height)
  return c
}
// Try each path in order and return the first one that loads (or null)
export async function firstWorking(list) {
  for (const s of list || []) {
    if (!s) continue
    try { await loadImg(s); return s } catch {}
  }
  return null
}

/* ---------- songs: official embed players (YouTube, Spotify, SoundCloud, Instagram) ---------- */
const yt = (id, vertical) => (id ? { src: `https://www.youtube.com/embed/${id}?rel=0`, ratio: vertical ? '9 / 16' : '16 / 9', maxW: vertical ? 380 : undefined } : null)
export function embedFor(raw) {
  let u
  try { u = new URL(String(raw).trim()) } catch { return null }
  const h = u.hostname.replace(/^(www|m)\./, '')
  if (h === 'youtu.be') return yt(u.pathname.slice(1))
  if (h.endsWith('youtube.com')) {
    if (u.pathname.startsWith('/shorts/')) return yt(u.pathname.split('/')[2], true)
    if (u.pathname.startsWith('/embed/')) return yt(u.pathname.split('/')[2])
    const v = u.searchParams.get('v'), list = u.searchParams.get('list')
    if (v) return yt(v)
    if (list) return { src: `https://www.youtube.com/embed/videoseries?list=${list}`, ratio: '16 / 9' }
  }
  if (h === 'vimeo.com') {
    const id = u.pathname.split('/').filter(Boolean).pop()
    if (/^\d+$/.test(id)) return { src: `https://player.vimeo.com/video/${id}`, ratio: '16 / 9' }
  }
  if (h === 'facebook.com' || h === 'fb.watch') {
    const vertical = u.pathname.includes('/reel')
    return { src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(raw.trim())}&show_text=false`, ratio: vertical ? '9 / 16' : '16 / 9', maxW: vertical ? 380 : undefined }
  }
  if (h === 'open.spotify.com') {
    const m = u.pathname.match(/\/(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/)
    if (m) return { src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, h: m[1] === 'track' ? 152 : 352 }
  }
  if (h === 'soundcloud.com') return { src: `https://w.soundcloud.com/player/?url=${encodeURIComponent(raw)}&color=%23b98318`, h: 166 }
  if (h === 'instagram.com') {
    const m = u.pathname.match(/\/(reel|p|tv)\/([\w-]+)/)
    if (m) return { src: `https://www.instagram.com/${m[1]}/${m[2]}/embed`, h: 720, maxW: 480 }
  }
  return null
}

/* ---------- video maker (canvas, runs fully in the browser) ---------- */
const SLIDE = 3.6, FADE = 0.8
const SERIF = "'Cormorant Garamond',Georgia,serif", SCRIPT = "'Great Vibes','Brush Script MT',cursive"
const GOLD = '#f1d57a'
const isTelugu = (t) => /[\u0C00-\u0C7F]/.test(t || '')

// Background behind photos (colours come from the chosen card theme). Small canvas, scaled up when drawn.
function prepPlain(W, H, c1 = '#721232', c2 = '#2a0612') {
  const c = document.createElement('canvas'); c.width = Math.round(W / 3); c.height = Math.round(H / 3)
  const x = c.getContext('2d')
  const g = x.createRadialGradient(c.width / 2, c.height * 0.3, 0, c.width / 2, c.height * 0.4, Math.max(c.width, c.height) * 0.8)
  g.addColorStop(0, c1); g.addColorStop(1, c2)
  x.fillStyle = g; x.fillRect(0, 0, c.width, c.height)
  return c
}
function prepBg(img, W, H) {
  const c = document.createElement('canvas'); c.width = Math.round(W / 3); c.height = Math.round(H / 3)
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'
  const r = Math.max(c.width / img.width, c.height / img.height) * 1.2
  const w = img.width * r, h = img.height * r
  try { x.filter = 'blur(8px) brightness(.6)' } catch {}
  x.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h)
  try { x.filter = 'none' } catch {}
  x.fillStyle = 'rgba(20,4,10,.3)'; x.fillRect(0, 0, c.width, c.height)
  return c
}
// Only shrink a photo if it is bigger than the video needs. Never enlarge it here.
function prepFit(img, W, H) {
  const k = Math.min(W / img.width, H / img.height) * 1.06
  if (k >= 1) return img
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k))
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'
  x.drawImage(img, 0, 0, c.width, c.height)
  return c
}
function diamond(x, cx, cy, r) { x.fillStyle = GOLD; x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r, cy); x.lineTo(cx, cy + r); x.lineTo(cx - r, cy); x.closePath(); x.fill() }

// Slides are drawn ONCE into their own canvas (see getSlide), so this can be as rich as we like.
function drawSlide(ctx, s, W, H) {
  const u = Math.min(W, H)
  if (s.kind === 'custom') { s.render(ctx, W, H); return }   // card made by the card kit (Telugu themes)
  if (s.kind === 'photo') {
    const caption = !!(s.role || s.name)
    // safe = WhatsApp Status: keep the photo and caption away from the top bar and the reply bar
    const safe = !!s.safe
    const top = safe ? H * 0.1 : H * 0.03
    const bottom = caption ? (safe ? H * 0.76 : H * 0.8) : (safe ? H * 0.88 : H * 0.94)
    const availW = W * 0.9, availH = bottom - top
    if (s.bg) ctx.drawImage(s.bg, 0, 0, W, H)
    if (s.sacred) {
      // soft golden halo behind the divine image
      const hg = ctx.createRadialGradient(W / 2, top + availH / 2, u * 0.1, W / 2, top + availH / 2, Math.max(W, H) * 0.6)
      hg.addColorStop(0, 'rgba(255,200,90,.55)'); hg.addColorStop(0.5, 'rgba(255,160,50,.18)'); hg.addColorStop(1, 'rgba(255,160,50,0)')
      ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H)
    }
    const pic = s.fit || s.img
    // whole photo is always visible (nothing is cropped); no zoom, so every pixel stays sharp
    const r = Math.min(availW / pic.width, availH / pic.height)
    const w = pic.width * r, h = pic.height * r
    const px = (W - w) / 2, py = top + (availH - h) / 2
    ctx.drawImage(pic, px, py, w, h)
    // gold double frame with corner diamonds
    ctx.strokeStyle = GOLD; ctx.lineWidth = Math.max(3, u * 0.006)
    ctx.strokeRect(px - u * 0.012, py - u * 0.012, w + u * 0.024, h + u * 0.024)
    ctx.strokeStyle = 'rgba(241,213,122,.45)'; ctx.lineWidth = Math.max(1.5, u * 0.002)
    ctx.strokeRect(px - u * 0.024, py - u * 0.024, w + u * 0.048, h + u * 0.048)
    ;[[px, py], [px + w, py], [px, py + h], [px + w, py + h]].forEach(([cx, cy]) => {
      diamond(ctx, cx + (cx === px ? -1 : 1) * u * 0.012, cy + (cy === py ? -1 : 1) * u * 0.012, u * 0.011)
    })
    if (caption) {
      const g0 = safe ? 0.72 : 0.78
      const g = ctx.createLinearGradient(0, H * g0, 0, H)
      g.addColorStop(0, 'rgba(20,4,10,0)'); g.addColorStop(1, 'rgba(20,4,10,.9)')
      ctx.fillStyle = g; ctx.fillRect(0, H * g0, W, H * (1 - g0))
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      const fam = s.font || SERIF
      if (s.role) {
        ctx.fillStyle = GOLD; ctx.font = isTelugu(s.role) ? `700 ${u * 0.04}px ${TELUGU}` : `${s.font ? 400 : 700} ${u * 0.04}px ${fam}`
        const t = isTelugu(s.role) ? s.role : s.role.toUpperCase().split('').join(' ')   // never split Telugu letters
        ctx.fillText(t, W / 2, H * (safe ? 0.795 : 0.865), W * 0.9)
      }
      if (s.name) { ctx.fillStyle = '#fff'; ctx.font = `${s.font ? 400 : 700} ${u * 0.058}px ${fam}`; ctx.fillText(s.name, W / 2, H * (safe ? 0.85 : 0.925), W * 0.92) }
    }
    return
  }
  // title / end card: maroon + gold with toranam, rangoli and a gold frame (drawn once)
  ctx.drawImage(textBg(W, H), 0, 0)
  if (s.ganesh) {
    const gh = Math.min(H * 0.13, W * 0.22), gw = (s.ganesh.width / s.ganesh.height) * gh
    ctx.save(); ctx.shadowColor = 'rgba(255,190,70,.85)'; ctx.shadowBlur = u * 0.04
    ctx.drawImage(s.ganesh, (W - gw) / 2, H * 0.115, gw, gh); ctx.restore()
  }
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = u * 0.012; ctx.shadowOffsetY = u * 0.004
  s.lines.forEach((l) => {
    ctx.fillStyle = l.color || '#fbeedd'
    const fam = l.tel ? TELUGU : l.script ? SCRIPT : SERIF
    ctx.font = `${l.script || l.tel ? 400 : 700} ${u * l.size}px ${fam}`
    ctx.fillText(l.text, W / 2, H * l.y, W * 0.88)
  })
  ctx.restore()
}

/* ----- Hindu wedding card look for the title and end cards ----- */
const TELUGU = "'Noto Serif Telugu','Noto Sans Telugu',serif"
const CARD_CACHE = {}
function marigold(x, cx, cy, r) {
  x.fillStyle = '#f59e0b'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill()
  x.fillStyle = '#ea580c'; x.beginPath(); x.arc(cx, cy, r * 0.62, 0, 7); x.fill()
  x.fillStyle = '#b91c1c'; x.beginPath(); x.arc(cx, cy, r * 0.28, 0, 7); x.fill()
}
// string of mango leaves with marigolds (toranam)
function band(W, hgt) {
  hgt = Math.round(hgt)
  const key = 'b' + W + 'x' + hgt
  if (CARD_CACHE[key]) return CARD_CACHE[key]
  const c = document.createElement('canvas'); c.width = W; c.height = hgt
  const x = c.getContext('2d')
  const n = Math.max(8, Math.round(W / (hgt * 0.6))), step = W / n, y0 = hgt * 0.1
  x.strokeStyle = '#d4a437'; x.lineWidth = Math.max(2, hgt * 0.035)
  x.beginPath(); x.moveTo(0, y0); x.lineTo(W, y0); x.stroke()
  for (let i = 0; i < n; i++) {
    const cx = i * step + step / 2, lw = step * 0.36, lh = hgt * 0.86
    x.fillStyle = '#2f7d32'
    x.beginPath(); x.moveTo(cx, y0)
    x.bezierCurveTo(cx - lw * 1.5, y0 + lh * 0.3, cx - lw * 1.2, y0 + lh * 0.72, cx, y0 + lh)
    x.bezierCurveTo(cx + lw * 1.2, y0 + lh * 0.72, cx + lw * 1.5, y0 + lh * 0.3, cx, y0); x.fill()
    x.strokeStyle = '#1c5a22'; x.lineWidth = Math.max(1, hgt * 0.012)
    x.beginPath(); x.moveTo(cx, y0 + 2); x.lineTo(cx, y0 + lh * 0.9); x.stroke()
    marigold(x, i * step, y0 + hgt * 0.04, hgt * 0.085)
  }
  marigold(x, W, y0 + hgt * 0.04, hgt * 0.085)
  return (CARD_CACHE[key] = c)
}
function textBg(W, H) {
  const key = 't' + W + 'x' + H
  if (CARD_CACHE[key]) return CARD_CACHE[key]
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const x = c.getContext('2d'), u = Math.min(W, H)
  const g = x.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.5, Math.max(W, H) * 0.85)
  g.addColorStop(0, '#8e1a2c'); g.addColorStop(0.55, '#5a0d20'); g.addColorStop(1, '#2a040c')
  x.fillStyle = g; x.fillRect(0, 0, W, H)
  const g2 = x.createRadialGradient(W / 2, H, 0, W / 2, H, H * 0.5)
  g2.addColorStop(0, 'rgba(255,160,50,.38)'); g2.addColorStop(1, 'rgba(255,160,50,0)')
  x.fillStyle = g2; x.fillRect(0, 0, W, H)
  x.save(); x.translate(W / 2, H * 0.5); x.strokeStyle = 'rgba(241,213,122,.22)'; x.lineWidth = Math.max(1.5, u * 0.0025)
  ;[0.46, 0.4, 0.3, 0.2].forEach((r) => { x.beginPath(); x.arc(0, 0, u * r, 0, 7); x.stroke() })
  const ring = (n, r, rx, ry) => { for (let k = 0; k < n; k++) { x.save(); x.rotate((k * 2 * Math.PI) / n); x.beginPath(); x.ellipse(0, -u * r, u * rx, u * ry, 0, 0, 7); x.stroke(); x.restore() } }
  ring(8, 0.14, 0.03, 0.07); ring(16, 0.35, 0.025, 0.06); ring(24, 0.43, 0.02, 0.05)
  x.restore()
  x.strokeStyle = 'rgba(241,213,122,.85)'; x.lineWidth = Math.max(2, u * 0.003)
  const i1 = u * 0.03, i2 = u * 0.05
  x.strokeRect(i1, i1, W - 2 * i1, H - 2 * i1)
  x.strokeStyle = 'rgba(241,213,122,.35)'; x.strokeRect(i2, i2, W - 2 * i2, H - 2 * i2)
  ;[[i1, i1], [W - i1, i1], [i1, H - i1], [W - i1, H - i1]].forEach(([cx, cy]) => diamond(x, cx, cy, u * 0.014))
  x.drawImage(band(W, H * 0.085), 0, 0)
  return (CARD_CACHE[key] = x.canvas)
}

// exact length (full decode), so the video is exactly as long as the song
const AUDIO_CACHE = new WeakMap()
async function decodeAudio(file) {
  if (AUDIO_CACHE.has(file)) return AUDIO_CACHE.get(file)
  const ac = new (window.AudioContext || window.webkitAudioContext)()
  try { const buf = await ac.decodeAudioData(await file.arrayBuffer()); AUDIO_CACHE.set(file, buf); return buf } finally { try { ac.close() } catch {} }
}
export async function audioDuration(file) { return (await decodeAudio(file)).duration }

// Start time (seconds) of the loudest stretch of `len` seconds: a good place to start a short clip
export async function audioPeak(file, len) {
  const buf = await decodeAudio(file)
  const d = buf.getChannelData(0), step = Math.floor(buf.sampleRate * 0.5), bins = Math.floor(d.length / step)
  const w = Math.max(1, Math.round(len / 0.5))
  if (w >= bins) return 0
  const e = new Float32Array(bins)
  for (let k = 0; k < bins; k++) { let s = 0; const a = k * step; for (let j = a; j < a + step; j += 8) s += d[j] * d[j]; e[k] = s }
  let sum = 0; for (let k = 0; k < w; k++) sum += e[k]
  let best = sum, bi = 0
  for (let k = w; k < bins; k++) { sum += e[k] - e[k - w]; if (sum > best) { best = sum; bi = k - w + 1 } }
  return Math.max(0, Math.min(Math.floor(bi * 0.5), Math.floor(buf.duration - len)))
}

// The part of the song that goes in the video: always 44.1 kHz stereo (what AAC / WhatsApp expects),
// starting at `offset`, exactly `total` seconds long, with a soft fade in and fade out.
async function renderClip(buf, offset, total) {
  const sr = 44100, len = Math.max(1, Math.ceil(total * sr))
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext
  const oac = new OAC(2, len, sr)
  const src = oac.createBufferSource(); src.buffer = buf
  const g = oac.createGain()
  g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(1, Math.min(0.6, total / 4))
  g.gain.setValueAtTime(1, Math.max(0.7, total - 2.2)); g.gain.linearRampToValueAtTime(0, total)
  src.connect(g); g.connect(oac.destination)
  src.start(0, Math.max(0, Math.min(offset, Math.max(0, buf.duration - 0.1))), total)
  return await oac.startRendering()
}

/* ---------- video styles (templates) ---------- */
// motion = Ken Burns zoom amount, trans = transitions used one after another, fx = overlay effects,
// pulse = how strongly the picture pulses on the music beat, vignette = dark edges
export const VIDEO_STYLES = {
  classic:   { motion: 0,    trans: ['fade'],                                  fx: [],                                 pulse: 0,   vignette: 0 },
  cinematic: { motion: 0.08, trans: ['fade'],                                  fx: ['sparkle'],                        pulse: 0,   vignette: 0.4 },
  petals:    { motion: 0.07, trans: ['slide', 'fade'],                         fx: ['petals', 'sparkle'],              pulse: 0.5, vignette: 0.25 },
  nature:    { motion: 0.08, trans: ['zoom', 'fade', 'circle'],                fx: ['leaves', 'rays', 'fireflies'],    pulse: 0.3, vignette: 0.3 },
  glow:      { motion: 0.06, trans: ['flash', 'fade', 'zoom'],                 fx: ['bokeh', 'sparkle'],               pulse: 1,   vignette: 0.4 },
  festive:   { motion: 0.08, trans: ['slide', 'zoom', 'circle', 'flash', 'fade'], fx: ['petals', 'sparkle', 'rays', 'bokeh'], pulse: 0.8, vignette: 0.3 },
}

/* ---------- music beats: find the drum / bass hits so photos can change on the beat ---------- */
export function detectBeats(buf) {
  const sr = buf.sampleRate, c0 = buf.getChannelData(0), c1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : null
  const hop = Math.round(sr * 0.012), n = Math.floor(buf.length / hop)
  if (n < 50) return []
  const env = new Float32Array(n)
  const a = 1 - Math.exp((-2 * Math.PI * 200) / sr)          // low-pass ~200 Hz (kick drum and bass)
  let lp = 0, idx = 0
  for (let i = 0; i < n; i++) {
    let e = 0
    for (let j = 0; j < hop; j++, idx++) { const x = c1 ? (c0[idx] + c1[idx]) * 0.5 : c0[idx]; lp += a * (x - lp); e += lp * lp }
    env[i] = Math.sqrt(e / hop)
  }
  const flux = new Float32Array(n)
  for (let i = 1; i < n; i++) flux[i] = Math.max(0, env[i] - env[i - 1])
  const ps = new Float64Array(n + 1), ps2 = new Float64Array(n + 1)
  for (let i = 0; i < n; i++) { ps[i + 1] = ps[i] + flux[i]; ps2[i + 1] = ps2[i] + flux[i] * flux[i] }
  const w = Math.round(1.5 / 0.012), beats = []
  let last = -1
  for (let i = 2; i < n - 2; i++) {
    const lo = Math.max(0, i - w), hi = Math.min(n, i + w), cnt = hi - lo
    const mean = (ps[hi] - ps[lo]) / cnt, sd = Math.sqrt(Math.max(0, (ps2[hi] - ps2[lo]) / cnt - mean * mean))
    if (flux[i] > mean + 1.4 * sd && flux[i] >= flux[i - 1] && flux[i] >= flux[i + 1] && flux[i] > 1e-4) {
      const t = i * 0.012
      if (t - last > 0.3) { beats.push(t); last = t }
    }
  }
  return beats
}
// move each photo change to the nearest beat (within 0.7 s). The total length does not change.
function snapToBeats(slides, beats, total, minDur = 1.4) {
  const durs = slides.map((s) => s.dur || SLIDE), n = slides.length
  if (n < 3 || total / n < minDur * 1.25) return slides
  const starts = [0]; durs.forEach((d, i) => starts.push(starts[i] + d))
  const nb = [0]
  for (let i = 1; i < n; i++) {
    let best = starts[i], bd = 0.7
    for (const t of beats) { const d = Math.abs(t - starts[i]); if (d < bd) { bd = d; best = t } }
    nb.push(Math.max(best, nb[i - 1] + minDur))
  }
  nb.push(total)
  for (let i = n - 1; i >= 1; i--) nb[i] = Math.min(nb[i], nb[i + 1] - minDur)
  if (nb.some((v, i) => i > 0 && v - nb[i - 1] < minDur - 0.01)) return slides
  return slides.map((s, i) => ({ ...s, dur: nb[i + 1] - nb[i] }))
}

/* ---------- overlay effects: petals, leaves, sparkles, sun rays, bokeh, fireflies ---------- */
function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const spriteCache = {}
function sprite(key, size, fn) {
  if (!spriteCache[key]) { const c = document.createElement('canvas'); c.width = c.height = size; fn(c.getContext('2d'), size); spriteCache[key] = c }
  return spriteCache[key]
}
const petalSprite = (col) => sprite('p' + col, 64, (x, s) => {
  x.translate(s / 2, s / 2)
  const g = x.createRadialGradient(0, -s * 0.12, 2, 0, 0, s * 0.46)
  g.addColorStop(0, '#fff3b0'); g.addColorStop(0.4, col); g.addColorStop(1, 'rgba(110,40,0,.9)')
  x.fillStyle = g; x.beginPath(); x.moveTo(0, -s * 0.44)
  x.bezierCurveTo(s * 0.4, -s * 0.2, s * 0.3, s * 0.34, 0, s * 0.44); x.bezierCurveTo(-s * 0.3, s * 0.34, -s * 0.4, -s * 0.2, 0, -s * 0.44); x.fill()
})
const leafSprite = (col) => sprite('l' + col, 64, (x, s) => {
  x.translate(s / 2, s / 2)
  const g = x.createLinearGradient(-s * 0.3, -s * 0.4, s * 0.3, s * 0.4)
  g.addColorStop(0, '#9be37a'); g.addColorStop(0.5, col); g.addColorStop(1, '#14501f')
  x.fillStyle = g; x.beginPath(); x.moveTo(0, -s * 0.46)
  x.bezierCurveTo(s * 0.42, -s * 0.15, s * 0.3, s * 0.3, 0, s * 0.46); x.bezierCurveTo(-s * 0.3, s * 0.3, -s * 0.42, -s * 0.15, 0, -s * 0.46); x.fill()
  x.strokeStyle = 'rgba(10,60,20,.6)'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(0, -s * 0.4); x.lineTo(0, s * 0.42); x.stroke()
})
const sparkSprite = sprite('spark', 64, (x, s) => {
  x.translate(s / 2, s / 2)
  const g = x.createRadialGradient(0, 0, 0, 0, 0, s / 2); g.addColorStop(0, 'rgba(255,248,210,1)'); g.addColorStop(0.25, 'rgba(255,220,120,.55)'); g.addColorStop(1, 'rgba(255,200,80,0)')
  x.fillStyle = g; x.fillRect(-s / 2, -s / 2, s, s)
  x.fillStyle = 'rgba(255,252,230,.95)'; x.beginPath()
  x.moveTo(0, -s * 0.46); x.quadraticCurveTo(s * 0.04, -s * 0.04, s * 0.46, 0); x.quadraticCurveTo(s * 0.04, s * 0.04, 0, s * 0.46)
  x.quadraticCurveTo(-s * 0.04, s * 0.04, -s * 0.46, 0); x.quadraticCurveTo(-s * 0.04, -s * 0.04, 0, -s * 0.46); x.fill()
})
const bokehSprite = (col) => sprite('b' + col, 128, (x, s) => {
  const g = x.createRadialGradient(s / 2, s / 2, s * 0.05, s / 2, s / 2, s / 2)
  g.addColorStop(0, col + 'ee'); g.addColorStop(0.7, col + '55'); g.addColorStop(0.92, col + '88'); g.addColorStop(1, col + '00')
  x.fillStyle = g; x.beginPath(); x.arc(s / 2, s / 2, s / 2, 0, 7); x.fill()
})
function makeVignette(W, H) {
  const c = document.createElement('canvas'); c.width = Math.round(W / 3); c.height = Math.round(H / 3)
  const x = c.getContext('2d'), r = Math.hypot(c.width, c.height) / 2
  const g = x.createRadialGradient(c.width / 2, c.height / 2, r * 0.45, c.width / 2, c.height / 2, r)
  g.addColorStop(0, 'rgba(10,3,6,0)'); g.addColorStop(1, 'rgba(10,3,6,.85)')
  x.fillStyle = g; x.fillRect(0, 0, c.width, c.height)
  return c
}
function makeFx(style, W, H) {
  const kinds = style.fx || []
  if (!kinds.length) return { draw() {} }
  const amt = style.amt == null ? 0.6 : style.amt, u = Math.min(W, H), area = Math.max(0.6, Math.min(1.6, (W * H) / (720 * 1280)))
  const rnd = mulberry(20261213), R = (a, b) => a + (b - a) * rnd()
  const cnt = (n) => Math.max(0, Math.round(n * amt * area))
  const PCOL = ['#f59e0b', '#ea580c', '#fbbf24', '#f97316', '#e11d48'], LCOL = ['#3f9b3a', '#5fb34a', '#2f7d32', '#7ac55a']
  const fall = (n, cols, mk) => Array.from({ length: n }, (_, i) => ({ x0: rnd(), ph: rnd(), dur: R(7, 13), size: u * R(0.028, 0.055), rot0: R(0, 6.28), rs: R(-1.6, 1.6), amp: u * R(0.04, 0.11), fq: R(0.6, 1.4), a: R(0.75, 1), s: mk(cols[i % cols.length]) }))
  const petals = kinds.includes('petals') ? fall(Math.min(40, cnt(20)), PCOL, petalSprite) : []
  const leaves = kinds.includes('leaves') ? fall(Math.min(36, cnt(16)), LCOL, leafSprite) : []
  const sparks = kinds.includes('sparkle') ? Array.from({ length: Math.min(40, cnt(26)) }, () => ({ x: rnd(), y: rnd(), ph: R(0, 6.28), sp: R(1.2, 3.2), size: u * R(0.018, 0.045) })) : []
  const bokeh = kinds.includes('bokeh') ? Array.from({ length: Math.min(18, cnt(12)) }, (_, i) => ({ x: rnd(), y: rnd(), r: u * R(0.045, 0.13), ph: R(0, 6.28), sp: R(0.4, 1.1), vx: R(-0.012, 0.012), vy: R(-0.02, -0.005), s: bokehSprite(['#ffd27a', '#ffe9b0', '#ffb36b'][i % 3]) })) : []
  const flies = kinds.includes('fireflies') ? Array.from({ length: Math.min(24, cnt(14)) }, () => ({ x: rnd(), y: rnd(), ax: R(0.04, 0.1), ay: R(0.03, 0.08), fa: R(0.2, 0.6), fb: R(0.25, 0.7), ph: R(0, 6.28), size: u * R(0.025, 0.05) })) : []
  const rays = kinds.includes('rays')
  const fallDraw = (ctx, t, arr, k) => arr.forEach((p) => {
    const f = (t / p.dur + p.ph) % 1, y = -p.size + f * (H + 2 * p.size)
    const x = p.x0 * W + Math.sin(t * p.fq + p.ph * 6.28) * p.amp
    ctx.save(); ctx.globalAlpha = p.a * k; ctx.translate(x, y); ctx.rotate(p.rot0 + t * p.rs * 0.6 + Math.sin(t * p.fq) * 0.5)
    ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(t * p.rs * 1.1 + p.ph * 9)))
    ctx.drawImage(p.s, -p.size / 2, -p.size / 2, p.size, p.size); ctx.restore()
  })
  return {
    // soft = on the Telugu cards: only gentle sparkles, so the writing stays clear
    draw(ctx, t, soft, env) {
      ctx.save()
      if (!soft) {
        if (rays) {
          ctx.globalCompositeOperation = 'lighter'
          const g = ctx.createLinearGradient(0, 0, W * 0.7, H * 0.9); g.addColorStop(0, 'rgba(255,236,170,.09)'); g.addColorStop(1, 'rgba(255,236,170,0)')
          ctx.fillStyle = g
          for (let k = 0; k < 6; k++) {
            const ang = 0.55 + k * 0.17 + Math.sin(t * 0.22 + k * 1.7) * 0.06, wd = u * (0.05 + 0.035 * ((k * 5) % 3)), L = Math.hypot(W, H) * 1.1
            const dx = Math.cos(ang), dy = Math.sin(ang), px = -dy, py = dx
            ctx.beginPath(); ctx.moveTo(-W * 0.06, -H * 0.06)
            ctx.lineTo(-W * 0.06 + dx * L + px * wd * 2.4, -H * 0.06 + dy * L + py * wd * 2.4)
            ctx.lineTo(-W * 0.06 + dx * L - px * wd * 2.4, -H * 0.06 + dy * L - py * wd * 2.4); ctx.closePath(); ctx.fill()
          }
          ctx.globalCompositeOperation = 'source-over'
        }
        fallDraw(ctx, t, leaves, 1); fallDraw(ctx, t, petals, 1)
        ctx.globalCompositeOperation = 'lighter'
        bokeh.forEach((b) => {
          const x = (((b.x + b.vx * t) % 1.2) + 1.2) % 1.2 - 0.1, y = (((b.y + b.vy * t) % 1.2) + 1.2) % 1.2 - 0.1
          ctx.globalAlpha = Math.min(1, (0.2 + 0.16 * Math.sin(t * b.sp + b.ph)) * (1 + 0.9 * env))
          ctx.drawImage(b.s, x * W - b.r, y * H - b.r, b.r * 2, b.r * 2)
        })
        flies.forEach((f) => {
          const x = f.x * W + Math.sin(t * f.fa + f.ph) * f.ax * W, y = f.y * H + Math.sin(t * f.fb + f.ph * 2) * f.ay * H
          ctx.globalAlpha = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(t * 2.4 + f.ph * 3)), 2)
          ctx.drawImage(sparkSprite, x - f.size, y - f.size, f.size * 2, f.size * 2)
        })
      } else ctx.globalCompositeOperation = 'lighter'
      sparks.forEach((s) => {
        const a = Math.pow(Math.max(0, Math.sin(t * s.sp + s.ph)), 3) * (soft ? 0.55 : 1) * (1 + 0.6 * env)
        if (a < 0.02) return
        ctx.globalAlpha = Math.min(1, a); const z = s.size * (0.6 + 0.4 * a) * 2
        ctx.drawImage(sparkSprite, s.x * W - z / 2, s.y * H - z / 2, z, z)
      })
      ctx.restore()
    },
  }
}

// Draws the video frame for time t (seconds). Each slide is rendered once and then just copied (fast, pixel perfect).
function makeFrameDrawer(ctx, slides, W, H, total, style, beats) {
  const durs = slides.map((s) => s.dur || SLIDE)
  const starts = durs.map((_, k) => durs.slice(0, k).reduce((a, b) => a + b, 0))
  const trans = style.trans && style.trans.length ? style.trans : ['fade']
  const fx = makeFx(style, W, H), vig = style.vignette ? makeVignette(W, H) : null
  const lru = new Map()
  const getSlide = (s) => {
    const key = s.kind === 'photo' ? s.img : s
    let c = lru.get(key)
    if (c) { lru.delete(key); lru.set(key, c); return c }
    c = document.createElement('canvas'); c.width = W; c.height = H
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'
    drawSlide(x, s, W, H)
    lru.set(key, c)
    if (lru.size > 6) lru.delete(lru.keys().next().value)
    return c
  }
  // 0..1 "how recently was the last beat" (used for the pulse)
  const beatEnv = (t) => {
    if (!beats.length || !style.pulse) return 0
    let lo = 0, hi = beats.length - 1, r = -1
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (beats[mid] <= t) { r = mid; lo = mid + 1 } else hi = mid - 1 }
    return r < 0 ? 0 : Math.exp(-(t - beats[r]) * 6)
  }
  // draw one slide with its slow zoom / pan (Ken Burns); p = progress through the slide (can go a little over 1)
  const put = (idx, p, env, o = {}) => {
    const s = slides[idx], c = getSlide(s)
    let k = 1, px = 0, py = 0
    if (s.kind === 'photo') {
      if (style.motion) {
        const q = idx % 2 === 0 ? p : 1 - p, sg = idx % 4 < 2 ? 1 : -1, amp = style.motion * (0.15 + 0.85 * Math.max(0, Math.min(1, q))) * 0.8
        k = 1 + style.motion * (0.15 + 0.85 * Math.max(0, Math.min(1, q)))
        const m = Math.max(-1, Math.min(1, p * 2 - 1))
        px = m * amp * (W / 2) * sg; py = m * amp * (H / 2) * 0.35 * -sg
      }
      k *= 1 + (style.pulse || 0) * 0.016 * env
    }
    k *= o.scale || 1
    ctx.save()
    ctx.globalAlpha = o.alpha == null ? 1 : o.alpha
    if (o.clipR != null) { ctx.beginPath(); ctx.arc(W / 2, H / 2, o.clipR, 0, Math.PI * 2); ctx.clip() }
    ctx.translate(W / 2 + px + (o.dx || 0), H / 2 + py); ctx.scale(k, k)
    ctx.drawImage(c, -W / 2, -H / 2)
    ctx.restore()
  }
  return (t) => {
    let i = 0
    while (i < slides.length - 1 && t >= starts[i + 1]) i++
    const per = durs[i], local = Math.min(per, Math.max(0, t - starts[i])), cur = slides[i], env = beatEnv(t)
    const toCard = cur.kind !== 'photo' && i > 0
    const type = i > 0 ? (cur.sacred ? 'fade' : trans[(i - 1) % trans.length]) : 'fade'   // blessings always enter with a gentle fade
    const fade = Math.min(toCard ? 1.2 : type === 'flash' ? 0.5 : type === 'fade' ? FADE : 0.8, per / 3)
    ctx.globalAlpha = 1
    if (local < fade) {
      const e0 = local / fade, e = e0 * e0 * (3 - 2 * e0), pp = i > 0 ? 1 + local / durs[i - 1] : 1
      if (i === 0) { ctx.fillStyle = '#16070d'; ctx.fillRect(0, 0, W, H); put(0, local / per, env, { alpha: e0 }) }
      else if (toCard) {
        // photo -> card: fade out to dark first, then fade the card in (no overlap, no merging)
        ctx.fillStyle = '#16070d'; ctx.fillRect(0, 0, W, H)
        if (e0 < 0.5) put(i - 1, pp, env, { alpha: 1 - e0 * 2 }); else put(i, local / per, env, { alpha: (e0 - 0.5) * 2 })
      } else if (type === 'slide') { put(i - 1, pp, env, { dx: -e * W }); put(i, local / per, env, { dx: (1 - e) * W }) }
      else if (type === 'zoom') { put(i - 1, pp, env, { scale: 1 + 0.25 * e }); put(i, local / per, env, { alpha: e, scale: 0.86 + 0.14 * e }) }
      else if (type === 'circle') { put(i - 1, pp, env); put(i, local / per, env, { clipR: e * Math.hypot(W, H) * 0.5 }) }
      else if (type === 'flash') {
        if (e0 < 0.5) put(i - 1, pp, env); else put(i, local / per, env)
        ctx.fillStyle = `rgba(255,240,200,${(e0 < 0.5 ? e0 * 2 : (1 - e0) * 2) * 0.85})`; ctx.fillRect(0, 0, W, H)
      } else { put(i - 1, pp, env); put(i, local / per, env, { alpha: e }) }
    } else put(i, local / per, env)
    ctx.globalAlpha = 1
    const photo = cur.kind === 'photo'
    fx.draw(ctx, t, !photo, env)
    if (vig && photo) { ctx.globalAlpha = style.vignette; ctx.drawImage(vig, 0, 0, W, H); ctx.globalAlpha = 1 }
    if (style.pulse && photo && env > 0.02) { ctx.fillStyle = `rgba(255,236,170,${0.1 * style.pulse * env})`; ctx.fillRect(0, 0, W, H) }
    if (i + 1 < slides.length && local > per - 1.3) getSlide(slides[i + 1])   // get the next slide ready early
    const left = total - t
    if (i === slides.length - 1 && left < 0.7) {
      ctx.fillStyle = `rgba(22,7,13,${Math.min(1, 1 - Math.max(0, left) / 0.7)})`
      ctx.fillRect(0, 0, W, H)
    }
  }
}

// yields to the browser without being slowed down when the tab is in the background
const yieldNow = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0) })

// High quality, exact-length MP4 (H.264 + AAC, plays on WhatsApp, iPhone and Android)
// status = WhatsApp Status build: constant bitrate (if the browser allows it) and a keyframe every second,
// which makes the file download and start playing reliably on weak networks and older phones.
async function encodeMp4({ canvas, draw, total, W, H, fps, bitrate, clip, audioBitrate = 192000, codecs, hw = 'no-preference', status = false, onProgress, signal }) {
  let vcfg = null
  for (const codec of codecs) {
    // avc.format 'avc' = the normal MP4 layout; software = more predictable on some phones
    const base = { codec, width: W, height: H, bitrate, framerate: fps, latencyMode: 'quality', hardwareAcceleration: hw, avc: { format: 'avc' } }
    // constant bitrate first (WhatsApp friendly), then the normal mode if this browser refuses it
    const tries = status ? [{ ...base, bitrateMode: 'constant' }, base] : [base]
    for (const c of tries) {
      try { if ((await VideoEncoder.isConfigSupported(c)).supported) { vcfg = c; break } } catch {}
    }
    if (vcfg) break
  }
  if (!vcfg) throw new Error('no-h264')

  const sampleRate = 44100, channels = 2
  if (clip) {
    if (typeof AudioEncoder === 'undefined') throw new Error('no-aac')
    let ok = null
    try { ok = await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate, numberOfChannels: channels, bitrate: audioBitrate }) } catch {}
    if (!ok || !ok.supported) throw new Error('no-aac')
  }

  const target = new ArrayBufferTarget()
  const muxer = new Muxer({
    target, fastStart: 'in-memory', firstTimestampBehavior: 'offset',
    video: { codec: 'avc', width: W, height: H, frameRate: fps },
    audio: clip ? { codec: 'aac', numberOfChannels: channels, sampleRate } : undefined,
  })
  let err = null, chunks = 0
  const venc = new VideoEncoder({ output: (c, m) => { chunks++; muxer.addVideoChunk(c, m) }, error: (e) => { err = e } })
  venc.configure(vcfg)
  let aenc = null
  const stop = () => { try { venc.close() } catch {} try { aenc && aenc.close() } catch {} }
  try {
    const n = Math.ceil(total * fps)
    for (let k = 0; k < n; k++) {
      if (signal && signal.aborted) throw new Error('Cancelled')
      if (err) throw err
      draw(k / fps)
      const frame = new VideoFrame(canvas, { timestamp: Math.round((k * 1e6) / fps), duration: Math.round(1e6 / fps) })
      venc.encode(frame, { keyFrame: k % (fps * (status ? 1 : 2)) === 0 })
      frame.close()
      while (venc.encodeQueueSize > 6) { if (err) throw err; await yieldNow() }
      if (k % 4 === 0) { onProgress && onProgress((k / n) * 0.93); await yieldNow() }
    }
    await venc.flush()
    if (err) throw err
    if (chunks < n * 0.9) throw new Error(`encoder produced only ${chunks} of ${n} frames`)

    if (clip) {
      aenc = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: (e) => { err = e } })
      aenc.configure({ codec: 'mp4a.40.2', sampleRate, numberOfChannels: channels, bitrate: audioBitrate })
      const totalFrames = Math.min(clip.length, Math.ceil(total * sampleRate)), CH = 4096
      for (let off = 0; off < totalFrames; off += CH) {
        if (signal && signal.aborted) throw new Error('Cancelled')
        if (err) throw err
        const len = Math.min(CH, totalFrames - off)
        const data = new Float32Array(len * channels)
        for (let c = 0; c < channels; c++) data.set(clip.getChannelData(Math.min(c, clip.numberOfChannels - 1)).subarray(off, off + len), c * len)
        const ad = new AudioData({ format: 'f32-planar', sampleRate, numberOfFrames: len, numberOfChannels: channels, timestamp: Math.round((off / sampleRate) * 1e6), data })
        aenc.encode(ad); ad.close()
        while (aenc.encodeQueueSize > 20) { if (err) throw err; await yieldNow() }
      }
      await aenc.flush()
    }
    if (err) throw err
    stop()
    muxer.finalize()
    onProgress && onProgress(1)
    return { url: URL.createObjectURL(new Blob([target.buffer], { type: 'video/mp4' })), ext: 'mp4', size: target.buffer.byteLength, codec: vcfg.codec }
  } catch (e) { stop(); throw e }
}

// Opens the finished file in a hidden video player and checks that it really plays (length, size, picture).
// If this browser cannot play H.264 itself, the check is skipped (the file is not judged).
function probeVideo(url, expected) {
  return new Promise((resolve) => {
    const v = document.createElement('video')
    if (!v.canPlayType('video/mp4; codecs="avc1.42E01E"')) return resolve({ ok: true, skipped: true })
    v.muted = true; v.playsInline = true; v.preload = 'auto'
    let done = false
    const tm = setTimeout(() => fin({ ok: false, error: 'the player did not open it (timeout)' }), 15000)
    const fin = (r) => { if (done) return; done = true; clearTimeout(tm); try { v.removeAttribute('src'); v.load() } catch {} resolve(r) }
    v.onerror = () => fin({ ok: false, error: 'the player could not decode it (code ' + (v.error && v.error.code) + ')' })
    v.onloadedmetadata = () => {
      const d = v.duration
      if (!isFinite(d) || d <= 0 || Math.abs(d - expected) > 2.5 || !v.videoWidth) return fin({ ok: false, error: `wrong file details (${d} s, ${v.videoWidth} px)` })
      v.currentTime = Math.min(d - 0.2, Math.max(0.1, d * 0.5))
    }
    v.onseeked = () => fin({ ok: true, duration: v.duration })
    v.src = url
  })
}

// Old real-time recorder, only used when the browser has no WebCodecs (may give .webm, which WhatsApp cannot play)
async function recordLive({ canvas, draw, clip, total, onProgress, signal, bitrate, fps }) {
  const stream = canvas.captureStream(fps)
  let ac, src
  if (clip) {
    ac = new (window.AudioContext || window.webkitAudioContext)()
    src = ac.createBufferSource(); src.buffer = clip
    const dest = ac.createMediaStreamDestination(); src.connect(dest)
    dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t))
  }
  const mime = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
    .find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || ''
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: bitrate } : undefined)
  const chunks = []
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  let wake = null
  try { wake = await navigator.wakeLock?.request('screen') } catch {}
  return new Promise((resolve, reject) => {
    let timer = null, cancelled = false
    const cleanup = () => {
      clearInterval(timer)
      try { wake && wake.release() } catch {}
      try { src && src.stop() } catch {}
      try { stream.getTracks().forEach((t) => t.stop()) } catch {}
      try { ac && ac.close() } catch {}
    }
    rec.onstop = () => {
      cleanup()
      if (cancelled) return reject(new Error('Cancelled'))
      const blob = new Blob(chunks, { type: mime || 'video/webm' })
      resolve({ url: URL.createObjectURL(blob), ext: mime.includes('mp4') ? 'mp4' : 'webm', size: blob.size })
    }
    rec.onerror = (e) => { cleanup(); reject(e.error || e) }
    rec.start(1000); if (src) src.start()
    const t0 = performance.now()
    const frame = () => {
      if (signal && signal.aborted) { cancelled = true; if (rec.state !== 'inactive') rec.stop(); return }
      const t = (performance.now() - t0) / 1000
      if (t >= total + 0.3) { clearInterval(timer); if (rec.state !== 'inactive') rec.stop(); return }
      draw(Math.min(t, total - 0.001))
      onProgress && onProgress(Math.min(1, t / total))
    }
    timer = setInterval(frame, Math.round(1000 / fps))
    frame()
  })
}

// status = WhatsApp Status build: the bitrate you pass is used as is (not raised), audio is 96 kbps,
// H.264 Baseline / Main profile at Level 3.1 (plays on old and new phones), constant bitrate,
// so the file stays small and downloads reliably for every contact.
export async function buildVideo({ slides, audioFile, audioOffset = 0, duration, W, H, onProgress, signal, blurBg = false, bitrate = 12000000, fps = 30, bgColors, style, beatSync = false, status = false }) {
  try {
    await document.fonts.load(`64px 'Great Vibes'`); await document.fonts.load(`700 40px 'Cormorant Garamond'`)
    await document.fonts.load(`40px 'Noto Serif Telugu'`, 'శుభ లగ్న పత్రిక శాఖ వివాహ ఆహ్వానం')
  } catch {}
  const total = duration || slides.reduce((a, s) => a + (s.dur || SLIDE), 0)
  const st = { ...VIDEO_STYLES.classic, ...(style || {}) }
  // the chosen part of the song: 44.1 kHz stereo, exact length, soft fades
  let clip = null
  if (audioFile) clip = await renderClip(await decodeAudio(audioFile), audioOffset, total)
  // music beats: photos change on the beat and the picture pulses with it
  let beats = []
  if (clip && (beatSync || st.pulse)) { try { beats = detectBeats(clip) } catch {} }
  if (beatSync && beats.length >= 4) slides = snapToBeats(slides, beats, total)
  // one pre-scaled copy + one background per unique photo (repeated slides share them)
  const fits = new Map(), bgs = new Map()
  const plain = blurBg ? null : prepPlain(W, H, bgColors && bgColors[0], bgColors && bgColors[1])
  slides.forEach((s) => {
    if (s.kind !== 'photo') return
    if (!fits.has(s.img)) { fits.set(s.img, prepFit(s.img, W, H)); bgs.set(s.img, blurBg ? prepBg(s.img, W, H) : plain) }
    s.fit = fits.get(s.img); s.bg = bgs.get(s.img)
  })
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d', { alpha: false })
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'

  const draw = makeFrameDrawer(ctx, slides, W, H, total, st, beats)
  // high bitrate is what keeps the picture sharp (no blocky pixels); WhatsApp Status keeps the small size instead
  const hiBitrate = status ? bitrate : Math.max(bitrate, W >= 1080 || H >= 1080 ? 16000000 : 8000000)
  const job = { canvas, draw, total, W, H, fps, bitrate: hiBitrate, clip, status, audioBitrate: status ? 96000 : 192000, onProgress, signal }

  // Try the best way first. After each try the finished file is opened in a player to make sure it really plays;
  // if it does not, the next (more careful) way is used. This is what protects you from a video that "cannot play".
  const log = []
  if (typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined') {
    // WhatsApp Status: Baseline / Main profile, Level 3.1 plays on old and new phones.
    // Normal (non-status) videos keep the High profile for best quality.
    const statusCodecs = ['avc1.42E01F', 'avc1.4D401F', 'avc1.42E028', 'avc1.4D0028']
    const attempts = status ? [
      { name: 'H.264 Baseline' + (clip ? ' + AAC' : ''), codecs: ['avc1.42E01F'], hw: 'prefer-software', audio: true },
      { name: 'H.264 Main' + (clip ? ' + AAC' : ''), codecs: ['avc1.4D401F'], hw: 'no-preference', audio: true },
      { name: 'H.264 compat' + (clip ? ' + AAC' : ''), codecs: statusCodecs, hw: 'no-preference', audio: true },
    ] : [
      { name: 'H.264' + (clip ? ' + AAC' : ''), codecs: ['avc1.640028', 'avc1.4D0028', 'avc1.64002A', 'avc1.42E028'], hw: 'no-preference', audio: true },
      { name: 'H.264 software' + (clip ? ' + AAC' : ''), codecs: ['avc1.42E028', 'avc1.4D0028'], hw: 'prefer-software', audio: true },
    ]
    if (clip) attempts.push({ name: 'H.264 video only', codecs: status ? statusCodecs : ['avc1.42E028', 'avc1.4D0028', 'avc1.640028'], hw: 'prefer-software', audio: false, silent: true })
    for (let i = 0; i < attempts.length; i++) {
      const a = attempts[i]
      try {
        onProgress && onProgress(0)
        const r = await encodeMp4({ ...job, codecs: a.codecs, hw: a.hw, clip: a.audio ? clip : null })
        const pr = await probeVideo(r.url, total)
        if (pr.ok) return { ...r, beats: beats.length, silent: !!a.silent, verified: !pr.skipped,
          info: `${a.name} · ${r.codec} · ${W}×${H} · ${pr.skipped ? 'not checked (this browser cannot play H.264)' : 'checked: plays OK, ' + pr.duration.toFixed(1) + ' s'}` }
        log.push(`${a.name}: ${pr.error}`); URL.revokeObjectURL(r.url)
      } catch (e) {
        if (e && e.message === 'Cancelled') throw e
        log.push(`${a.name}: ${(e && e.message) || e}`)
        if (e && e.message === 'no-aac') { const nx = attempts.findIndex((x, j) => j > i && !x.audio); if (nx > i) i = nx - 1 }   // no AAC here: go straight to video only
      }
    }
    console.warn('MP4 encoder attempts failed:', log)
  } else log.push('this browser has no WebCodecs')
  const r = await recordLive(job)
  return { ...r, beats: beats.length, silent: false, verified: false, info: 'Fallback recorder (' + (log.join('; ') || 'no WebCodecs') + ')' }
}