import React, { useEffect, useRef, useState } from 'react'
import { WEDDING } from './config.js'
import { useMedia, loadImg, firstWorking } from './mediatools.js'
import { THEMES, TPLS, FONTS, DEFAULT_CARD, loadCard, saveCard, ensureFont, loadAssets, drawCardFit, drawSpreadFit, palette, fontOf } from './cardkit.js'
import './extras.css'

const QUICK = ['పసుపు దంచడం', 'మెహందీ', 'సంగీత్', 'నిశ్చితార్థం', 'వివాహ మహోత్సవం', 'రిసెప్షన్', 'విందు భోజనం']
const PR = typeof window !== 'undefined' ? Math.min(2, Math.max(1, Math.round(window.devicePixelRatio || 1))) : 1

export default function CardMaker() {
  const media = useMedia()
  const [card, setCard] = useState(loadCard)
  const [tick, setTick] = useState(0)
  const [photo, setPhoto] = useState(null)
  const [toast, setToast] = useState('')
  const [busy, setBusy] = useState(false)
  const cv = useRef(null)
  const set = (patch) => setCard((c) => { const n = { ...c, ...patch }; saveCard(n); return n })
  const say = (t, ms = 2500) => { setToast(t); if (ms) setTimeout(() => setToast(''), ms) }

  // load every font once (each one separately, so one failure never breaks the others)
  useEffect(() => {
    ensureFont('Noto Serif Telugu'); ensureFont('Noto Sans Telugu')
    FONTS.forEach((f) => ensureFont(f[0]))
    const f = () => setTick((t) => t + 1)
    document.fonts && document.fonts.addEventListener('loadingdone', f)
    return () => document.fonts && document.fonts.removeEventListener('loadingdone', f)
  }, [])

  // couple photo: the one uploaded in the Studio, or the website photo
  useEffect(() => {
    let off = false
    ;(async () => {
      const src = media.couple || (await firstWorking(WEDDING.coupleImg))
      if (!src) return
      try { const im = await loadImg(src); if (!off) setPhoto(im) } catch {}
    })()
    return () => { off = true }
  }, [media.couple])

  // live preview (one card, or two pages side by side)
  const spread = card.layout === 'spread'
  useEffect(() => {
    let off = false
    ;(async () => {
      await ensureFont(fontOf(card))
      const assets = await loadAssets(card)
      const c = cv.current
      if (off || !c) return
      c.width = (spread ? 1080 : 540) * PR; c.height = 960 * PR
      const ctx = c.getContext('2d')
      if (spread) drawSpreadFit(ctx, c.width, c.height, card, assets, photo)
      else drawCardFit(ctx, c.width, c.height, card, assets, photo, 'card')
    })()
    return () => { off = true }
  }, [card, tick, photo])

  // kind: 'single' | 'spread' (both pages in one picture) | 'left' | 'right'
  const makeBlob = async (kind) => {
    await ensureFont(fontOf(card))
    const assets = await loadAssets(card)
    const c = document.createElement('canvas')
    const ctx = (c.width = kind === 'spread' ? 2160 : 1080, c.height = 1920, c.getContext('2d'))
    if (kind === 'spread') drawSpreadFit(ctx, c.width, c.height, card, assets, photo)
    else drawCardFit(ctx, c.width, c.height, card, assets, photo, kind === 'left' ? 'left' : kind === 'right' ? 'right' : 'card')
    return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('blob'))), 'image/png'))
  }
  const save1 = (b, name) => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  }
  const download = async (kind) => {
    setBusy(true); say('పత్రిక సిద్ధమవుతోంది…', 0)
    try {
      const names = { single: 'vivaha-ahvanam.png', spread: 'vivaha-ahvanam-2-pages.png', left: 'vivaha-ahvanam-page-1.png', right: 'vivaha-ahvanam-page-2.png' }
      save1(await makeBlob(kind), names[kind]); say('డౌన్‌లోడ్ పూర్తయింది ✓')
    } catch { say('సమస్య వచ్చింది, మళ్లీ ప్రయత్నించండి', 4000) }
    setBusy(false)
  }
  const share = async () => {
    setBusy(true); say('పత్రిక సిద్ధమవుతోంది…', 0)
    try {
      const kinds = spread ? ['left', 'right'] : ['single']
      const files = []
      for (const k of kinds) files.push(new File([await makeBlob(k)], spread ? `vivaha-ahvanam-page-${k === 'left' ? 1 : 2}.png` : 'vivaha-ahvanam.png', { type: 'image/png' }))
      if (navigator.canShare && navigator.canShare({ files })) { await navigator.share({ files, title: 'వివాహ ఆహ్వానం' }); say('షేర్ చేయబడింది ✓') }
      else { files.forEach((f) => save1(f, f.name)); say('ఈ బ్రౌజర్‌లో షేర్ లేదు, ఫోటోలు డౌన్‌లోడ్ అయ్యాయి', 3500) }
    } catch (e) { if (!e || e.name !== 'AbortError') say('సమస్య వచ్చింది, మళ్లీ ప్రయత్నించండి', 4000); else setToast('') }
    setBusy(false)
  }
  const random = () => { const r = (a) => a[Math.floor(Math.random() * a.length)]; set({ theme: r(THEMES).id, tpl: r(TPLS).id, font: r(FONTS)[0] }) }
  const reset = () => { if (confirm('అన్ని వివరాలు మొదటి స్థితికి రీసెట్ చేయాలా?')) { saveCard({ ...DEFAULT_CARD }); setCard({ ...DEFAULT_CARD }) } }

  // (plain functions, not components, so typing never loses focus)
  const field = (k, label, o = {}) => (
    <div className="cm-f" key={k}>
      <label>{label}</label>
      {o.area
        ? <textarea value={card[k] || ''} onChange={(e) => set({ [k]: e.target.value })} />
        : <input type={o.type || 'text'} value={card[k] || ''} placeholder={o.ph || ''} inputMode={o.mode} onChange={(e) => set({ [k]: e.target.value })} />}
    </div>
  )
  const check = (k, label) => (
    <label className="cm-chk" key={k}><input type="checkbox" checked={!!card[k]} onChange={(e) => set({ [k]: e.target.checked })} /> {label}</label>
  )
  const curFont = fontOf(card)
  const evs = card.events || []
  const setEv = (i, patch) => set({ events: evs.map((e, j) => (j === i ? { ...e, ...patch } : e)) })
  const addEv = (title = '') => set({ events: [...evs, { title, date: card.date, time: '' }] })
  const delEv = (i) => set({ events: evs.filter((_, j) => j !== i) })

  return (
    <div className="cm">
      <div className={"cm-grid" + (spread ? " spread" : "")}>
        <div className="cm-edit">
          <div className="s-card">
            <h2>0 · పత్రిక రూపం</h2>
            <div className="cm-chips cm-tp">
              <button type="button" className={'cm-chip' + (!spread ? ' on' : '')} onClick={() => set({ layout: 'single' })}>
                <span className="cm-ic">📄</span><b>ఒక పేజీ</b><small>Single card</small>
              </button>
              <button type="button" className={'cm-chip' + (spread ? ' on' : '')} onClick={() => set({ layout: 'spread' })}>
                <span className="cm-ic">📖</span><b>రెండు పేజీలు</b><small>Folded card (2 pages)</small>
              </button>
            </div>
            {spread && <p className="s-note">పేజీ 1: ఆహ్వానం, వధూవరుల పేర్లు, తేదీ. పేజీ 2: కార్యక్రమ వివరాలు, వేదిక, సంప్రదింపు, శుభాకాంక్షలు.</p>}
          </div>

          <div className="s-card">
            <h2>1 · థీమ్ ఎంచుకోండి</h2>
            <div className="cm-chips cm-th">
              {THEMES.map((t) => (
                <button key={t.id} type="button" className={'cm-chip' + (card.theme === t.id ? ' on' : '')} onClick={() => set({ theme: t.id })}>
                  <span className="cm-sw" style={{ background: `linear-gradient(90deg,${t.paper} 0 25%,${t.accent} 25% 60%,${t.gold} 60% 100%)` }} />
                  <b style={{ fontFamily: `"${t.font}", "Noto Serif Telugu", serif` }}>{t.head}</b>
                  <small>{t.nm}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="s-card">
            <h2>2 · టెంప్లేట్ ఎంచుకోండి</h2>
            <div className="cm-chips cm-tp">
              {TPLS.map((t) => (
                <button key={t.id} type="button" className={'cm-chip' + (card.tpl === t.id ? ' on' : '')} onClick={() => set({ tpl: t.id })}>
                  <span className="cm-ic">{t.ic}</span><b>{t.nm}</b><small>{t.en}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="s-card">
            <h2>3 · ఫాంట్ ఎంచుకోండి</h2>
            <p className="s-note">ఎంచుకోకపోతే థీమ్‌కు సరిపోయే ఫాంట్ వాడబడుతుంది.</p>
            <div className="cm-chips cm-ft">
              {FONTS.map((f) => (
                <button key={f[0]} type="button" className={'cm-chip' + (curFont === f[0] ? ' on' : '')} onClick={() => set({ font: f[0] })}>
                  <b style={{ fontFamily: `"${f[0]}", "Noto Serif Telugu", serif`, fontWeight: 400 }}>శ్రీరస్తు శుభమస్తు</b>
                  <small>{f[0]}</small>
                </button>
              ))}
            </div>
            <div className="cm-f">
              <label>అక్షరాల పరిమాణం: {card.scale}%</label>
              <input type="range" min="70" max="115" value={card.scale} onChange={(e) => set({ scale: +e.target.value })} />
            </div>
          </div>

          <div className="s-card">
            <h2>4 · వివరాలు నింపండి</h2>
            <p className="s-note">తెలుగులో టైప్ చేయండి (మొబైల్‌లో Gboard తెలుగు కీబోర్డ్ వాడండి). ఈ వివరాలే వీడియోలో కూడా వస్తాయి.</p>
            {field('title', 'శీర్షిక')}
            {field('invite', 'ఆహ్వాన వాక్యం', { area: true })}
            <div className="cm-two">
              {field('bride', 'వధువు పేరు')}{field('groom', 'వరుడు పేరు')}
              {field('brideP', 'వధువు తల్లిదండ్రులు (ఐచ్ఛికం)', { ph: 'శ్రీ ... & శ్రీమతి ...' })}
              {field('groomP', 'వరుడు తల్లిదండ్రులు (ఐచ్ఛికం)', { ph: 'శ్రీ ... & శ్రీమతి ...' })}
            </div>
            {check('prefix', 'పేర్ల ముందు "చి.ల.సౌ." / "చి." చేర్చండి')}
            <div className="cm-two">
              {field('date', 'వివాహ తేదీ', { type: 'date' })}{field('time', 'ముహూర్త సమయం (ఐచ్ఛికం)', { type: 'time' })}
            </div>
            {field('panchang', 'తిథి / పంచాంగ వివరాలు (ఐచ్ఛికం)', { ph: 'ఉదా: మార్గశిర శుద్ధ ...' })}
            {field('venue', 'వివాహ వేదిక')}
            {field('address', 'చిరునామా')}
            {field('family', 'కుటుంబాల పేర్లు')}
            {field('phone', 'ఫోన్ నంబర్ (ఐచ్ఛికం)', { mode: 'tel' })}
            {spread && <>
              <h3 className="cm-h3">కార్యక్రమ వివరాలు (పేజీ 2)</h3>
              <p className="s-note">ప్రతి కార్యక్రమానికి పేరు, తేదీ, సమయం ఇవ్వండి. కింది బటన్లతో త్వరగా చేర్చండి.</p>
              {evs.map((e, i) => (
                <div className="cm-ev" key={i}>
                  <input type="text" value={e.title} placeholder="కార్యక్రమం పేరు" onChange={(x) => setEv(i, { title: x.target.value })} />
                  <input type="date" value={e.date} onChange={(x) => setEv(i, { date: x.target.value })} />
                  <input type="time" value={e.time} onChange={(x) => setEv(i, { time: x.target.value })} />
                  <button type="button" className="cm-del" onClick={() => delEv(i)} aria-label="తొలగించు">✕</button>
                </div>
              ))}
              <div className="cm-quick">
                {QUICK.map((q) => <button key={q} type="button" className="cm-q" onClick={() => addEv(q)}>＋ {q}</button>)}
                <button type="button" className="cm-q" onClick={() => addEv('')}>＋ ఇతర</button>
              </div>
              {field('rsvp', 'సంప్రదించవలసినవారు (ప్రతి లైన్‌కు ఒకరు)', { area: true, ph: 'శ్రీ రాము: 98765 43210' })}
              {field('wishes', 'వారి శుభాకాంక్షలతో (ప్రతి లైన్‌కు ఒక పేరు)', { area: true, ph: 'రాము కుటుంబం' })}
            </>}
            {check('digits', 'తెలుగు అంకెలు వాడండి (౧౩, ౨౦౨౬)')}
            {check('photo', 'వధూవరుల ఫోటో చేర్చండి')}
          </div>
        </div>

        <div className="cm-prev">
          <canvas ref={cv} width={(spread ? 1080 : 540) * PR} height={960 * PR} />
          <div className="cm-acts">
            {spread ? <>
              <button className="btn sm" disabled={busy} onClick={() => download('spread')}>⬇ రెండు పేజీలు (ఒకే చిత్రం)</button>
              <button className="btn sm" disabled={busy} onClick={() => download('left')}>⬇ పేజీ 1</button>
              <button className="btn sm" disabled={busy} onClick={() => download('right')}>⬇ పేజీ 2</button>
            </> : <button className="btn sm" disabled={busy} onClick={() => download('single')}>⬇ PNG డౌన్‌లోడ్</button>}
            <button className="btn sm" disabled={busy} onClick={share}>↗ షేర్</button>
            <button className="btn ghost sm" onClick={random}>🎲 యాదృచ్ఛికం</button>
            <button className="btn ghost sm" onClick={reset}>↺ రీసెట్</button>
          </div>
          <p className="s-note">{spread ? 'ప్రతి పేజీ 1080 × 1920 (WhatsApp స్టేటస్‌కు సరిపోతుంది). షేర్ చేస్తే రెండు పేజీలు పంపబడతాయి.' : 'పరిమాణం 1080 × 1920 (WhatsApp స్టేటస్‌కు సరిపోతుంది).'} మీరు ఎంచుకున్న థీమ్, ఫాంట్‌తోనే వీడియో కూడా తయారవుతుంది.</p>
        </div>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}