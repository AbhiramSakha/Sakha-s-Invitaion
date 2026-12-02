/* Telugu wedding card kit: themes, templates, fonts, and a canvas renderer.
   The SAME renderer makes the PNG card and the title/end cards of the video. */

export const THEMES = [
  { id: 'srirastu',   head: 'శ్రీరస్తు',      nm: 'రాజ మెరూన్',    paper: '#fff8ea', tint: '#fbe6c0', ink: '#4a0d1c', accent: '#9b1230', gold: '#b8801a', band: '#5a0d20', font: 'Ramabhadra', shl: '|| శ్రీ గణేశాయ నమః ||' },
  { id: 'shubhamastu',head: 'శుభమస్తు',      nm: 'పసుపు కుంకుమ',  paper: '#fffbe6', tint: '#ffe9a8', ink: '#5a1a05', accent: '#c2410c', gold: '#b7791f', band: '#7c2d12', font: 'Mandali', shl: '|| శ్రీ లక్ష్మీ నారాయణాభ్యాం నమః ||' },
  { id: 'avighna',    head: 'అవిఘ్నమస్తు',   nm: 'మామిడి తోరణం',  paper: '#f8f6e4', tint: '#dfe9c3', ink: '#14301c', accent: '#8a1538', gold: '#a8761a', band: '#1e4d2b', font: 'Gurajada', shl: '|| వక్రతుండ మహాకాయ సూర్యకోటి సమప్రభ ||' },
  { id: 'kalyana',    head: 'కళ్యాణమస్తు',   nm: 'గులాబీ రాగం',   paper: '#fff5f7', tint: '#fcd5df', ink: '#4a0f26', accent: '#be185d', gold: '#b8860b', band: '#831843', font: 'Suranna', shl: '|| శ్రీ సీతా రామాభ్యాం నమః ||' },
  { id: 'mangala',    head: 'మంగళమస్తు',     nm: 'నీలమేఘం',       paper: '#f4f7fd', tint: '#d3def5', ink: '#10234a', accent: '#1d4ed8', gold: '#b8860b', band: '#172a5c', font: 'Dhurjati', shl: '|| శ్రీ వేంకటేశ్వరాయ నమః ||' },
  { id: 'sumangali',  head: 'సుమంగళీ భవ',    nm: 'కాంజీవరం',      paper: '#fbf5ff', tint: '#ecd5fb', ink: '#32104a', accent: '#7e22ce', gold: '#b8860b', band: '#4c1d95', font: 'Peddana', shl: '|| శ్రీ పార్వతీ పరమేశ్వరాభ్యాం నమః ||' },
  { id: 'shubham',    head: 'శుభం భూయాత్',   nm: 'కుంకుమ భరిణ',   paper: '#fff3ea', tint: '#ffd9bd', ink: '#4a0d0d', accent: '#b91c1c', gold: '#b45309', band: '#7f1d1d', font: 'Ramaraja', shl: '|| శ్రీ అన్నపూర్ణా దేవ్యై నమః ||' },
  { id: 'ayushman',   head: 'ఆయుష్మాన్ భవ',  nm: 'దీప కాంతి',     paper: '#3a0a14', tint: '#5e0d22', ink: '#fff1d0', accent: '#ffd36b', gold: '#f1d57a', band: '#1a0307', font: 'Timmana', shl: '|| శ్రీ మహాలక్ష్మ్యై నమః ||' },
]
export const TPLS = [
  { id: 'classic', ic: '🪔', nm: 'సంప్రదాయ', en: 'Classic' },
  { id: 'toran',   ic: '🌿', nm: 'తోరణం',    en: 'Toranam + Temple' },
  { id: 'mandala', ic: '❁',  nm: 'మండలం',    en: 'Rangoli' },
  { id: 'palm',    ic: '📜', nm: 'తాళపత్రం',  en: 'Palm leaf' },
]
/* [Google font name, has a bold weight] */
export const FONTS = [
  ['Ramabhadra'], ['Mandali'], ['Suranna'], ['Gurajada'], ['Dhurjati'], ['Ramaraja'], ['Peddana'], ['Timmana'],
  ['Tenali Ramakrishna'], ['Lakki Reddy'], ['Mallanna'], ['NTR'], ['Suravaram'], ['Gidugu'], ['Ponnala'],
  ['Sree Krushnadevaraya'], ['Ravi Prakash'], ['Chathura'], ['Noto Serif Telugu', 1], ['Noto Sans Telugu', 1],
  ['Hind Guntur', 1], ['Anek Telugu', 1], ['Tiro Telugu'], ['Baloo Tammudu 2', 1], ['Akaya Telivigala'],
]
export const DEFAULT_CARD = {
  theme: 'srirastu', tpl: 'toran', font: '', scale: 100, photo: false,
  title: 'శుభ లగ్న పత్రిక',
  invite: 'శ్రీమన్నారాయణుని కృపతో, పెద్దల ఆశీర్వాదంతో మా ఇంట జరుగు ఈ వివాహ మహోత్సవానికి మిమ్మల్ని కుటుంబ సమేతంగా ఆహ్వానిస్తున్నాము. వధూవరులను ఆశీర్వదించి మా సంతోషాన్ని రెట్టింపు చేయగలరు.',
  bride: 'గంగా ఉమా మహేశ్వరి', groom: 'బుర్రా వెంకటేష్', brideP: '', groomP: '', prefix: true,
  date: '2026-12-13', time: '', panchang: '',
  venue: 'సూర్య కన్వెన్షన్ హాల్', address: 'లారీ స్టాండ్ దగ్గర, సామర్లకోట, ఆంధ్రప్రదేశ్',
  family: 'సాఖా & బుర్రా కుటుంబాలు', phone: '', digits: false,
  layout: 'single',   // 'single' = one card, 'spread' = two pages like a folded printed card
  events: [{ title: 'వివాహ మహోత్సవం', date: '2026-12-13', time: '' }],
  rsvp: '', wishes: '',
}
const KEY = 'wedding-card-v1'
export const loadCard = () => { try { return { ...DEFAULT_CARD, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return { ...DEFAULT_CARD } } }
export const saveCard = (c) => { try { localStorage.setItem(KEY, JSON.stringify(c)) } catch {} }

/* ---------- Telugu helpers ---------- */
const TM = ['జనవరి', 'ఫిబ్రవరి', 'మార్చి', 'ఏప్రిల్', 'మే', 'జూన్', 'జూలై', 'ఆగస్టు', 'సెప్టెంబర్', 'అక్టోబర్', 'నవంబర్', 'డిసెంబర్']
const TD = ['ఆదివారం', 'సోమవారం', 'మంగళవారం', 'బుధవారం', 'గురువారం', 'శుక్రవారం', 'శనివారం']
const TDIG = '౦౧౨౩౪౫౬౭౮౯'
export const td = (v, on) => (on ? String(v).replace(/\d/g, (d) => TDIG[d]) : String(v))
export function fmtDate(v, digits) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); if (!m) return ''
  const y = +m[1], mo = +m[2], d = +m[3], wd = new Date(y, mo - 1, d).getDay()
  return `${TD[wd]}, ${td(d, digits)} ${TM[mo - 1]} ${td(y, digits)}`
}
export function fmtTime(v, digits) {
  const m = /^(\d{2}):(\d{2})$/.exec(v || ''); if (!m) return ''
  const h = +m[1], part = h < 4 ? 'తెల్లవారుజామున' : h < 12 ? 'ఉదయం' : h < 16 ? 'మధ్యాహ్నం' : h < 20 ? 'సాయంత్రం' : 'రాత్రి'
  return `${part} ${td(h % 12 || 12, digits)}:${td(m[2], digits)} గంటలకు`
}

export function fmtTimeShort(v, digits) {
  const m = /^(\d{2}):(\d{2})$/.exec(v || ''); if (!m) return ''
  const h = +m[1], part = h < 4 ? 'తెల్లవారుజామున' : h < 12 ? 'ఉదయం' : h < 16 ? 'మధ్యాహ్నం' : h < 20 ? 'సాయంత్రం' : 'రాత్రి'
  return `${part} ${td(h % 12 || 12, digits)}:${td(m[2], digits)}`
}

/* ---------- colours ---------- */
export function palette(spec) {
  const th = THEMES.find((t) => t.id === spec.theme) || THEMES[0]
  if (spec.tpl === 'palm') return { ...th, paper: '#ecd7a6', tint: '#e2c58a', ink: '#3a2108', accent: th.id === 'ayushman' ? '#7a1d12' : th.accent, gold: '#8a5a12', band: '#3a2108' }
  return th
}
export const fontOf = (spec) => spec.font || palette(spec).font
const hasBold = (name) => !!(FONTS.find((f) => f[0] === name) || [])[1]
export function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const A = p(a), B = p(b)
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')
}
const rgba = (hex, a) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return `rgba(${r},${g},${b},${a})` }

/* ---------- fonts (each loads on its own, so one failure never breaks the rest) ---------- */
const SAMPLE = 'శ్రీరస్తు శుభమస్తు అవిఘ్నమస్తు వివాహం'
const linked = {}
export function ensureFont(name) {
  const f = FONTS.find((x) => x[0] === name) || FONTS[0]
  if (!linked[f[0]]) {
    linked[f[0]] = new Promise((res) => {
      const l = document.createElement('link')
      l.rel = 'stylesheet'
      l.href = 'https://fonts.googleapis.com/css2?family=' + f[0].replace(/ /g, '+') + (f[1] ? ':wght@400;700' : '') + '&display=swap'
      l.onload = res; l.onerror = res
      document.head.appendChild(l)
      setTimeout(res, 6000)
    })
  }
  return linked[f[0]].then(() => document.fonts.load(`40px "${f[0]}"`, SAMPLE)).catch(() => {})
}

/* ---------- decorations drawn in code (no image files needed) ---------- */
export const TORAN_SVG = "<svg xmlns='http://www.w3.org/2000/svg' width='64' height='120' viewBox='0 0 64 120'><path d='M0 6H64' stroke='#a9741a' stroke-width='3'/><path d='M32 8C12 32 14 72 32 104C50 72 52 32 32 8Z' fill='#2f7d32'/><path d='M32 12V98' stroke='#1c5a22' stroke-width='1.6'/><path d='M32 8C20 30 20 66 32 96' stroke='#4fa24f' stroke-width='1.2' fill='none'/><circle cx='0' cy='16' r='8' fill='#f59e0b'/><circle cx='0' cy='16' r='3.5' fill='#c2410c'/><circle cx='64' cy='16' r='8' fill='#f59e0b'/><circle cx='64' cy='16' r='3.5' fill='#c2410c'/></svg>"
export function templeSvg(color) {
  const p = [`<path d='M0 300V284Q200 262 420 282T800 278T1200 282V300Z' fill='${color}'/>`]
  const cx = 600; let y = 292
  for (let i = 0; i < 8; i++) {
    const w = 210 - i * 24, h = i === 0 ? 40 : 22
    p.push(`<path d='M${cx - w / 2} ${y}L${cx + w / 2} ${y}L${cx + w / 2 - 9} ${y - h}L${cx - w / 2 + 9} ${y - h}Z' fill='${color}'/>`)
    p.push(`<rect x='${cx - w / 2 - 3}' y='${y - 3}' width='${w + 6}' height='4' rx='2' fill='${color}'/>`)
    if (i > 0) { const n = Math.max(1, Math.floor(w / 36)); for (let j = 0; j < n; j++) p.push(`<rect x='${cx - (n - 1) * 18 + j * 36 - 4}' y='${y - h + 6}' width='8' height='${h - 12}' rx='3' fill='#ffbf4d' fill-opacity='.85'/>`) }
    y -= h
  }
  p.push(`<rect x='${cx - 5}' y='${y - 14}' width='10' height='14' fill='${color}'/><ellipse cx='${cx}' cy='${y - 20}' rx='9' ry='11' fill='${color}'/><rect x='${cx - 1.5}' y='${y - 44}' width='3' height='24' fill='${color}'/>`)
  p.push(`<path d='M${cx - 15} 292V262Q${cx} 240 ${cx + 15} 262V292Z' fill='#ffbf4d' fill-opacity='.9'/>`)
  const palm = (x, lean, hgt) => {
    const tx = x + lean, ty = 292 - hgt
    p.push(`<path d='M${x} 292Q${x + lean * 0.2} ${292 - hgt / 2} ${tx} ${ty}' stroke='${color}' stroke-width='8' fill='none' stroke-linecap='round'/>`)
    ;[190, 215, 240, 265, 290, 315, 340].forEach((a) => {
      const r = (a * Math.PI) / 180, ex = tx + Math.cos(r) * 62, ey = ty + Math.sin(r) * 40 + 16, qx = tx + Math.cos(r) * 32, qy = ty + Math.sin(r) * 32 - 24
      p.push(`<path d='M${tx.toFixed(0)} ${ty.toFixed(0)}Q${qx.toFixed(0)} ${qy.toFixed(0)} ${ex.toFixed(0)} ${ey.toFixed(0)}' stroke='${color}' stroke-width='5' fill='none' stroke-linecap='round'/>`)
    })
    p.push(`<circle cx='${tx - 5}' cy='${ty + 7}' r='5' fill='${color}'/><circle cx='${tx + 6}' cy='${ty + 8}' r='5' fill='${color}'/>`)
  }
  ;[[120, 18, 190], [205, -14, 150], [300, 10, 120], [900, -10, 125], [995, 16, 175], [1085, -14, 140], [1165, 10, 190]].forEach((a) => palm(...a))
  return `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='300' viewBox='0 0 1200 300'>${p.join('')}</svg>`
}
export function mandalaSvg(c1, c2) {
  const p = []
  ;[[285, c1, 2], [268, c2, 1.2], [230, c1, 1.5], [150, c2, 1.2], [86, c1, 1.5], [40, c2, 1.2]].forEach(([r, c, w]) => p.push(`<circle cx='300' cy='300' r='${r}' fill='none' stroke='${c}' stroke-width='${w}' stroke-opacity='.45'/>`))
  const pet = (n, r, rx, ry, c) => { for (let k = 0; k < n; k++) p.push(`<ellipse cx='300' cy='${300 - r}' rx='${rx}' ry='${ry}' transform='rotate(${((k * 360) / n).toFixed(1)} 300 300)' fill='none' stroke='${c}' stroke-opacity='.5' stroke-width='1.4'/>`) }
  pet(8, 62, 16, 34, c2); pet(16, 118, 14, 32, c1); pet(24, 190, 12, 34, c2); pet(32, 252, 9, 26, c1)
  for (let k = 0; k < 48; k++) { const a = (k * 7.5 * Math.PI) / 180; p.push(`<circle cx='${(300 + 276 * Math.cos(a)).toFixed(1)}' cy='${(300 + 276 * Math.sin(a)).toFixed(1)}' r='2.2' fill='${c1}' fill-opacity='.6'/>`) }
  return `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'>${p.join('')}</svg>`
}
const imgCache = {}
const svgImg = (key, svg) => imgCache[key] || (imgCache[key] = new Promise((res) => {
  const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null)
  i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}))
const ganeshImg = () => imgCache.gan || (imgCache.gan = new Promise((res) => {
  const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = '/images/Ganesh.png'
}))
export async function loadAssets(spec) {
  const pal = palette(spec)
  const [toran, temple, mandala, ganesh] = await Promise.all([
    svgImg('toran', TORAN_SVG), svgImg('temple' + pal.band, templeSvg(pal.band)),
    svgImg('mandala' + pal.gold + pal.accent, mandalaSvg(pal.gold, pal.accent)), ganeshImg(),
  ])
  return { toran, temple, mandala, ganesh }
}

/* ---------- the card (designed at 540 x 960) ---------- */
const W0 = 540, H0 = 960
const PAD = { classic: [62, 62, 52], toran: [128, 170, 44], mandala: [68, 68, 54], palm: [80, 80, 84] }

function wrap(ctx, text, maxW) {
  const out = []
  String(text).split('\n').forEach((par) => {
    let line = ''
    par.split(/\s+/).filter(Boolean).forEach((w) => {
      const t = line ? line + ' ' + w : w
      if (!line || ctx.measureText(t).width <= maxW) line = t
      else { out.push(line); line = w }
    })
    if (line) out.push(line)
  })
  return out.length ? out : ['']
}
function diamond(ctx, cx, cy, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r, cy); ctx.closePath(); ctx.fill() }
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath() }

function paintBackground(ctx, spec, pal, a) {
  const t = spec.tpl
  if (t === 'palm') {
    const g = ctx.createLinearGradient(0, 0, W0, 0)
    ;[[0, '#d6b97c'], [0.1, '#ead5a1'], [0.5, '#f2e1b6'], [0.9, '#ead5a1'], [1, '#d6b97c']].forEach(([o, c]) => g.addColorStop(o, c))
    ctx.fillStyle = g; ctx.fillRect(0, 0, W0, H0)
    const edge = (x0, y0, x1, y1, rx, ry, rw, rh) => { const e = ctx.createLinearGradient(x0, y0, x1, y1); e.addColorStop(0, 'rgba(110,70,15,.5)'); e.addColorStop(1, 'rgba(110,70,15,0)'); ctx.fillStyle = e; ctx.fillRect(rx, ry, rw, rh) }
    edge(0, 0, 70, 0, 0, 0, 70, H0); edge(W0, 0, W0 - 70, 0, W0 - 70, 0, 70, H0); edge(0, 0, 0, 70, 0, 0, W0, 70); edge(0, H0, 0, H0 - 70, 0, H0 - 70, W0, 70)
    ;[30, W0 - 30].forEach((x) => { ctx.fillStyle = '#a8844a'; ctx.beginPath(); ctx.arc(x, H0 / 2, 10, 0, 7); ctx.fill(); ctx.fillStyle = '#4a3012'; ctx.beginPath(); ctx.arc(x, H0 / 2, 6, 0, 7); ctx.fill() })
    ctx.strokeStyle = 'rgba(110,70,15,.55)'; ctx.lineWidth = 2
    ;[34, H0 - 34].forEach((y) => { ctx.beginPath(); ctx.moveTo(34, y); ctx.lineTo(W0 - 34, y); ctx.stroke() })
    return
  }
  const g = ctx.createLinearGradient(0, 0, 0, H0)
  g.addColorStop(0, pal.paper); g.addColorStop(0.55, pal.paper); g.addColorStop(1, pal.tint)
  ctx.fillStyle = g; ctx.fillRect(0, 0, W0, H0)
  if (t === 'classic') {
    ctx.strokeStyle = pal.gold; ctx.lineWidth = 3; ctx.strokeRect(14, 14, W0 - 28, H0 - 28)
    ctx.lineWidth = 1; ctx.globalAlpha = 0.7; ctx.strokeRect(24, 24, W0 - 48, H0 - 48); ctx.globalAlpha = 1
    ;[[14, 14], [W0 - 14, 14], [14, H0 - 14], [W0 - 14, H0 - 14]].forEach(([x, y]) => diamond(ctx, x, y, 11, pal.gold))
  }
  if (t === 'toran') {
    if (a.toran) for (let x = 0; x < W0; x += 56) ctx.drawImage(a.toran, x, 0, 56, 105)
    if (a.temple) { const tw = 600; for (let x = (W0 - tw) / 2 - tw; x < W0; x += tw) if (x + tw > 0) ctx.drawImage(a.temple, x, H0 - 150, tw, 150) }
  }
  if (t === 'mandala') {
    if (a.mandala) ctx.drawImage(a.mandala, W0 / 2 - 310, H0 / 2 - 310, 620, 620)
    ctx.strokeStyle = pal.gold; ctx.lineWidth = 3; roundRect(ctx, 14, 14, W0 - 28, H0 - 28, 30); ctx.stroke()
  }
}

function makeItems(ctx, spec, pal, fam, bw, k, maxW, a, photo, mode) {
  const items = [], g = 8 * k
  const T = (str, size, color, weight = 400, lh = 1.55, gx = 1) => {
    if (!str) return
    const px = size * k, font = `${weight} ${px}px ${fam}`
    ctx.font = font
    const lines = wrap(ctx, str, maxW), lhp = px * lh
    items.push({ h: lines.length * lhp, gap: g * gx, draw: (c, cx, y) => {
      c.font = font; c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'
      lines.forEach((ln, i) => c.fillText(ln, cx, y + lhp * (i + 0.5)))
    } })
  }
  const rule = () => items.push({ h: 6 * k, gap: g, draw: (c, cx, y) => {
    const w = maxW * 0.6, gr = c.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0)
    gr.addColorStop(0, rgba(pal.gold, 0)); gr.addColorStop(0.5, rgba(pal.gold, 1)); gr.addColorStop(1, rgba(pal.gold, 0))
    c.fillStyle = gr; c.fillRect(cx - w / 2, y + 2 * k, w, 2)
  } })
  const row = (label, value, extra) => {
    T(label, 12, pal.gold, bw, 1.5, 0.35)
    T(value, 21, pal.ink, bw, 1.5, extra ? 0.2 : 1.1)
    if (extra) T(extra, 14, pal.ink, 400, 1.6, 1.1)
  }
  const D = spec.digits
  const photoItem = () => {
    if (!(photo && spec.photo)) return
    const w = 130 * k, h = 160 * k
    items.push({ h, gap: g, draw: (c, cx, y) => {
      c.save(); c.beginPath(); c.ellipse(cx, y + h / 2, w / 2, h / 2, 0, 0, 7); c.clip()
      const sc = Math.max(w / photo.width, h / photo.height)
      c.drawImage(photo, cx - (photo.width * sc) / 2, y + h / 2 - (photo.height * sc) / 2, photo.width * sc, photo.height * sc); c.restore()
      c.strokeStyle = pal.gold; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, y + h / 2, w / 2, h / 2, 0, 0, 7); c.stroke()
    } })
  }
  // big date band:  weekday | 13 | December 2026   (like a printed card)
  const dateBlock = () => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(spec.date || ''); if (!m) return
    const yy = +m[1], mo = +m[2], dd = +m[3], wd = new Date(yy, mo - 1, dd).getDay(), h = 86 * k
    items.push({ h, gap: g * 1.4, draw: (c, cx, y0) => {
      const L = cx - maxW / 2, R = cx + maxW / 2, x1 = L + maxW * 0.3, x2 = L + maxW * 0.7, my = y0 + h / 2
      c.strokeStyle = pal.gold; c.lineWidth = 1.5
      c.beginPath(); c.moveTo(L, y0 + 2); c.lineTo(R, y0 + 2); c.moveTo(L, y0 + h - 2); c.lineTo(R, y0 + h - 2)
      c.moveTo(x1, y0 + 14 * k); c.lineTo(x1, y0 + h - 14 * k); c.moveTo(x2, y0 + 14 * k); c.lineTo(x2, y0 + h - 14 * k); c.stroke()
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = pal.ink
      c.font = `${bw} ${17 * k}px ${fam}`; c.fillText(TD[wd], L + maxW * 0.15, my, maxW * 0.27)
      c.font = `${bw} ${54 * k}px ${fam}`; c.fillStyle = pal.accent; c.fillText(td(dd, D), cx, my)
      c.font = `${bw} ${16 * k}px ${fam}`; c.fillStyle = pal.ink
      c.fillText(TM[mo - 1], L + maxW * 0.85, my - 11 * k, maxW * 0.27); c.fillText(td(yy, D), L + maxW * 0.85, my + 12 * k, maxW * 0.27)
    } })
  }
  if (mode === 'right') {   // page 2: programme, venue, contact, compliments
    T('కార్యక్రమ వివరాలు', 30, pal.accent, bw, 1.5, 0.3)
    rule()
    ;(spec.events || []).filter((e) => e.title || e.date).forEach((e) => {
      const dv = fmtDate(e.date, D), tv = fmtTimeShort(e.time, D), th = 19 * k * 1.5, dh = dv ? 13 * k * 1.7 : 0
      items.push({ h: th + dh, gap: g * 1.2, draw: (c, cx, y) => {
        const L = cx - maxW / 2, R = cx + maxW / 2
        c.textBaseline = 'middle'; c.textAlign = 'left'
        c.font = `${bw} ${19 * k}px ${fam}`; c.fillStyle = pal.ink; c.fillText(e.title || '', L, y + th / 2, maxW * 0.6)
        if (dv) { c.font = `400 ${13 * k}px ${fam}`; c.fillStyle = pal.gold; c.fillText(dv, L, y + th + dh / 2, maxW * 0.62) }
        if (tv) { c.textAlign = 'right'; c.font = `${bw} ${16 * k}px ${fam}`; c.fillStyle = pal.accent; c.fillText(tv, R, y + th / 2, maxW * 0.38) }
      } })
    })
    rule()
    if (spec.venue || spec.address) row('వివాహ వేదిక', spec.venue, spec.address)
    const rs = (spec.rsvp || '').split('\n').map((x) => x.trim()).filter(Boolean)
    if (spec.phone) rs.push(td(spec.phone, D))
    if (rs.length) { T('సంప్రదించండి', 12, pal.gold, bw, 1.5, 0.35); rs.forEach((l, i) => T(l, 15, pal.ink, 400, 1.6, i === rs.length - 1 ? 1.2 : 0.15)) }
    const ws = (spec.wishes || '').split('\n').map((x) => x.trim()).filter(Boolean)
    if (ws.length) {
      rule(); T('వారి శుభాకాంక్షలతో', 14, pal.gold, bw, 1.5, 0.4)
      if (ws.length <= 3) ws.forEach((l) => T(l, 15, pal.ink, 400, 1.6, 0.15))
      else {
        const rows = Math.ceil(ws.length / 2), lh = 15 * k * 1.6
        items.push({ h: rows * lh, gap: g, draw: (c, cx, y) => {
          c.font = `400 ${15 * k}px ${fam}`; c.fillStyle = pal.ink; c.textAlign = 'center'; c.textBaseline = 'middle'
          ws.forEach((l, i) => c.fillText(l, cx + (i % 2 ? 1 : -1) * maxW / 4, y + lh * (Math.floor(i / 2) + 0.5), maxW / 2 - 8))
        } })
      }
    }
    return items
  }
  const gs = 70 * k
  items.push({ h: gs, gap: g, draw: (c, cx, y) => {
    if (a.ganesh) { const im = a.ganesh, s = Math.min(gs / im.width, gs / im.height); c.drawImage(im, cx - (im.width * s) / 2, y + (gs - im.height * s) / 2, im.width * s, im.height * s) }
    else { c.strokeStyle = pal.gold; c.lineWidth = 2; c.beginPath(); c.arc(cx, y + gs / 2, gs / 2 - 1, 0, 7); c.stroke(); c.font = `400 ${30 * k}px ${fam}`; c.fillStyle = pal.gold; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ఓం', cx, y + gs / 2) }
  } })
  T(pal.shl, 16, pal.gold)
  T(pal.head, 54, pal.accent, bw, 1.45)
  if (mode === 'left') {   // page 1: blessing, invitation, names, big date
    photoItem()
    T(spec.invite, 14, pal.ink, 400, 1.8, 1.2)
    T('వివాహ మహోత్సవం', 24, pal.gold, bw, 1.5, 0.6)
    if (spec.bride) T((spec.prefix ? 'చి.ల.సౌ. ' : '') + spec.bride, 30, pal.accent, bw, 1.5, 0.1)
    if (spec.brideP) T(spec.brideP + ' గార్ల కుమార్తె', 13, pal.ink, 400, 1.6, 0.3)
    if (spec.bride && spec.groom) T('వివాహం', 20, pal.gold, 400, 1.6, 0.3)
    if (spec.groom) T((spec.prefix ? 'చి. ' : '') + spec.groom, 30, pal.accent, bw, 1.5, 0.1)
    if (spec.groomP) T(spec.groomP + ' గార్ల కుమారుడు', 13, pal.ink, 400, 1.6, 0.3)
    dateBlock()
    T('ఇట్లు,', 15, pal.ink, 400, 1.6, 0.2)
    T(spec.family, 20, pal.accent, bw, 1.5, 0.6)
    return items
  }
  if (mode === 'end') {
    T('ధన్యవాదాలు', 28, pal.ink, bw, 1.5)
    T('వధూవరులను ఆశీర్వదించి మా సంతోషాన్ని రెట్టింపు చేయగలరు.', 16, pal.ink, 400, 1.8)
    rule()
    T('ఇట్లు,', 15, pal.ink, 400, 1.6, 0.2)
    T(spec.family, 22, pal.accent, bw, 1.5, 0.6)
    T('మీ రాకకై ఎదురు చూస్తూ…', 16, pal.ink)
    rule()
    row('వివాహ వేదిక', spec.venue, spec.address)
    const dv = fmtDate(spec.date, D); if (dv) T(dv, 19, pal.ink, bw, 1.5)
    if (spec.phone) T('సంప్రదించండి: ' + td(spec.phone, D), 15, pal.ink)
    return items
  }
  T(spec.title, 21, pal.ink, bw, 1.6)
  photoItem()
  T(spec.invite, 15, pal.ink, 400, 1.8)
  if (spec.bride) T((spec.prefix ? 'చి.ల.సౌ. ' : '') + spec.bride, 31, pal.accent, bw, 1.5, 0.15)
  if (spec.brideP) T(spec.brideP + ' గార్ల కుమార్తె', 14, pal.ink, 400, 1.6, 0.4)
  if (spec.bride && spec.groom) T('వివాహం', 20, pal.gold, 400, 1.6, 0.4)
  if (spec.groom) T((spec.prefix ? 'చి. ' : '') + spec.groom, 31, pal.accent, bw, 1.5, 0.15)
  if (spec.groomP) T(spec.groomP + ' గార్ల కుమారుడు', 14, pal.ink, 400, 1.6, 0.4)
  rule()
  const dv = fmtDate(spec.date, D), tv = fmtTime(spec.time, D)
  if (dv || spec.panchang) row('వివాహ తేదీ', dv, spec.panchang)
  if (tv) row('ముహూర్తం', tv)
  if (spec.venue || spec.address) row('వివాహ వేదిక', spec.venue, spec.address)
  T('ఇట్లు,', 15, pal.ink, 400, 1.6, 0.2)
  T(spec.family, 20, pal.accent, bw, 1.5, 0.6)
  T('మీ రాకకై ఎదురు చూస్తూ…', 15, pal.ink)
  if (spec.phone) T('సంప్రదించండి: ' + td(spec.phone, D), 15, pal.ink)
  return items
}

export function drawCard(ctx, spec, assets, photo, mode = 'card') {
  const pal = palette(spec), fname = fontOf(spec), bw = hasBold(fname) ? 700 : 400
  const fam = `"${fname}", "Noto Serif Telugu", serif`
  paintBackground(ctx, spec, pal, assets)
  const [pt, pb, ps] = PAD[spec.tpl] || PAD.toran
  const avail = H0 - pt - pb, maxW = W0 - 2 * ps
  let k = (spec.scale || 100) / 100, items = [], total = 0
  for (let n = 0; n < 40; n++) {
    items = makeItems(ctx, spec, pal, fam, bw, k, maxW, assets, photo, mode)
    total = items.reduce((s, it, i) => s + it.h + (i < items.length - 1 ? it.gap : 0), 0)
    if (total <= avail || k <= 0.45) break
    k = Math.round((k - 0.03) * 100) / 100
  }
  let y = pt + (avail - total) / 2
  items.forEach((it) => { it.draw(ctx, W0 / 2, y); y += it.h + it.gap })
}

/* draw the portrait card centred inside any W x H (video can be portrait or landscape) */
export function drawCardFit(ctx, W, H, spec, assets, photo, mode) {
  const pal = palette(spec), s = Math.min(W / W0, H / H0), ox = (W - W0 * s) / 2, oy = (H - H0 * s) / 2
  if (ox > 1 || oy > 1) { ctx.fillStyle = pal.tint; ctx.fillRect(0, 0, W, H) }
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s)
  ctx.beginPath(); ctx.rect(0, 0, W0, H0); ctx.clip()
  drawCard(ctx, spec, assets, photo, mode)
  ctx.restore()
}

/* two pages side by side, like the inside of a folded printed card (page 1 left, page 2 right) */
export function drawSpreadFit(ctx, W, H, spec, assets, photo) {
  const pal = palette(spec), s = Math.min(W / 1080, H / 960), ox = (W - 1080 * s) / 2, oy = (H - 960 * s) / 2
  if (ox > 1 || oy > 1) { ctx.fillStyle = pal.tint; ctx.fillRect(0, 0, W, H) }
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s)
  ;[['left', 0], ['right', 540]].forEach(([mode, x]) => {
    ctx.save(); ctx.translate(x, 0); ctx.beginPath(); ctx.rect(0, 0, 540, 960); ctx.clip()
    drawCard(ctx, spec, assets, photo, mode); ctx.restore()
  })
  const g = ctx.createLinearGradient(515, 0, 565, 0)   // soft shadow along the fold
  g.addColorStop(0, 'rgba(60,30,10,0)'); g.addColorStop(0.5, 'rgba(60,30,10,.3)'); g.addColorStop(1, 'rgba(60,30,10,0)')
  ctx.fillStyle = g; ctx.fillRect(515, 0, 50, 960)
  ctx.restore()
}