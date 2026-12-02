import React, { useEffect, useRef, useState } from 'react'
import './cardmaker.css'
import { THEMES, TEMPLATES, FONTS, drawCard, loadCardImgs, setUpload, ensureFont, loadFont, teDate, teTime } from './cardkit.js'

const FIELDS = [
  ['brideTe', 'వధువు పేరు'], ['brideParents', 'వధువు తల్లిదండ్రులు'],
  ['groomTe', 'వరుడు పేరు'], ['groomParents', 'వరుడు తల్లిదండ్రులు'],
  ['venue', 'వేదిక'], ['address', 'చిరునామా'],
  ['families', 'కుటుంబ సభ్యులు (ఇట్లు)'], ['phone', 'ఫోన్ నంబర్'],
]
const pick = (a) => a[Math.floor(Math.random() * a.length)]

export default function CardMaker({ card, setCard, couple }) {
  const cv = useRef(null)
  const [imgs, setImgs] = useState({})
  const [ver, setVer] = useState(0)
  const [note, setNote] = useState('')
  const th = THEMES.find((t) => t.id === card.theme) || THEMES[0]

  useEffect(() => { FONTS.forEach(loadFont) }, [])
  useEffect(() => {
    let off = false
    loadCardImgs(couple).then((i) => { if (!off) setImgs(i) })
    return () => { off = true }
  }, [couple, ver])
  useEffect(() => {
    let off = false
    ensureFont(card.font).then(() => {
      const c = cv.current
      if (!off && c) drawCard(c.getContext('2d'), 1080, 1920, card, imgs, 'card')
    })
    return () => { off = true }
  }, [card, imgs])

  const on = (k) => (e) => setCard({ [k]: e.target.value })
  const up = async (k, f) => { if (f) { await setUpload(k, f); setVer((v) => v + 1) } }
  const blob = () => new Promise((res) => cv.current.toBlob(res, 'image/png'))

  const download = async () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(await blob()); a.download = 'shubhalekha.png'; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  }
  const whatsapp = async () => {
    const text = [th.te, `${card.brideTe} & ${card.groomTe}`, `${teDate(card.date, card.digits)} ${teTime(card.time, card.digits)}`, `${card.venue}, ${card.address}`].join('\n')
    const file = new File([await blob()], 'shubhalekha.png', { type: 'image/png' })
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text }) } catch {}
      return
    }
    window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank')
    setNote('Your browser cannot attach the picture automatically. Download the PNG and attach it in WhatsApp.')
  }
  const print = async () => {
    const url = URL.createObjectURL(await blob())
    const w = window.open('', '_blank')
    if (!w) { setNote('Allow pop-ups to print, or download the PNG and print it.'); return }
    w.document.write(`<title>శుభలేఖ</title><body style="margin:0"><img src="${url}" style="display:block;margin:auto;max-width:100%;max-height:100vh" onload="setTimeout(function(){print()},250)">`)
    w.document.close()
  }
  const shuffle = () => setCard({ theme: pick(THEMES).id, tpl: pick(TEMPLATES).id, font: pick(FONTS) })

  return (
    <div className="s-card">
      <h2>శుభలేఖ · Wedding card</h2>
      <p className="s-note">Pick a theme, template and font. Everything on the card is in Telugu. Type names in Telugu.</p>
      <div className="cm">
        <div className="cm-prev">
          <canvas ref={cv} width="1080" height="1920" aria-label="Wedding card preview" />
          <div className="cm-acts">
            <button className="btn sm" onClick={download}>PNG download</button>
            <button className="btn sm" onClick={whatsapp}>WhatsApp</button>
            <button className="btn ghost sm" onClick={print}>Print / PDF</button>
            <button className="btn ghost sm" onClick={shuffle}>🎲 Random</button>
          </div>
          {note && <p className="s-note">{note}</p>}
        </div>

        <div className="cm-ctl">
          <h3>థీమ్ (Theme)</h3>
          <div className="cm-th">
            {THEMES.map((t) => (
              <button key={t.id} className={t.id === card.theme ? 'on' : ''} title={t.en}
                style={{ background: `linear-gradient(135deg,${t.bg[0]},${t.bg[1]})`, color: t.ink }}
                onClick={() => setCard({ theme: t.id })}>{t.te}</button>
            ))}
          </div>

          <h3>టెంప్లేట్ (Template)</h3>
          <div className="cm-th plain">
            {TEMPLATES.map((t) => (
              <button key={t.id} className={t.id === card.tpl ? 'on' : ''} onClick={() => setCard({ tpl: t.id })}>{t.te}</button>
            ))}
          </div>

          <h3>ఫాంట్ (Font)</h3>
          <div className="cm-fonts">
            {FONTS.map((f) => (
              <button key={f} className={f === card.font ? 'on' : ''} onClick={() => setCard({ font: f })}>
                <b style={{ fontFamily: `"${f}","Noto Serif Telugu",serif` }}>{th.te}</b><small>{f}</small>
              </button>
            ))}
          </div>

          <h3>వివరాలు (Details)</h3>
          <div className="cm-grid">
            {FIELDS.map(([k, label]) => (
              <label className="f" key={k}>{label}
                <input type="text" value={card[k] || ''} onChange={on(k)} />
              </label>
            ))}
            <label className="f">తేదీ (Date)<input type="date" value={card.date} onChange={on('date')} /></label>
            <label className="f">సమయం (Time)<input type="time" value={card.time} onChange={on('time')} /></label>
          </div>
          <p className="s-note">Parents field: “శ్రీ … &amp; శ్రీమతి …” becomes “… గార్ల కుమార్తె / కుమారుడు”.</p>

          <div className="s-row">
            <label><input type="checkbox" checked={!!card.digits} onChange={(e) => setCard({ digits: e.target.checked })} /> తెలుగు అంకెలు (౧౩) instead of 13</label>
            <label><input type="checkbox" checked={!!card.photo} onChange={(e) => setCard({ photo: e.target.checked })} /> Show the couple photo on the card</label>
            <label><input type="checkbox" checked={!!card.inVideo} onChange={(e) => setCard({ inVideo: e.target.checked })} /> Use this card, theme and font in the invitation video</label>
          </div>
          <div className="cm-up">
            <label className="btn ghost sm">Ganesh picture<input type="file" accept="image/*" hidden onChange={(e) => up('ganesh', e.target.files[0])} /></label>
            <label className="btn ghost sm">Couple photo<input type="file" accept="image/*" hidden onChange={(e) => { up('couple', e.target.files[0]); setCard({ photo: true }) }} /></label>
          </div>
        </div>
      </div>
    </div>
  )
}