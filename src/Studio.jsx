import React, { useEffect, useRef, useState } from 'react'
import { WEDDING } from './config.js'
import { useMedia, saveMedia, resizeFile, loadImg, fitImage, firstWorking, buildVideo, closeStudio, audioDuration, audioPeak, VIDEO_STYLES } from './mediatools.js'
import './extras.css'

const isMobile = typeof navigator !== 'undefined' && (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && window.innerWidth < 900))
const FLAG = 'wedding-video-running'

// Video templates shown on this page (the effects themselves are in mediatools.js: VIDEO_STYLES)
const STYLE_LIST = [
  { id: 'festive',   ic: '🎉', te: 'పండుగ',      en: 'Festive mix', d: 'Petals, sparkles, sun rays and golden bokeh with mixed transitions' },
  { id: 'petals',    ic: '🌼', te: 'పూల వర్షం',   en: 'Petal rain',  d: 'Marigold petals keep falling, photos slide in' },
  { id: 'nature',    ic: '🍃', te: 'ప్రకృతి',     en: 'Nature',      d: 'Falling leaves, sunbeams and fireflies, zoom and circle reveals' },
  { id: 'glow',      ic: '🪔', te: 'దీప కాంతి',   en: 'Diya glow',   d: 'Warm golden light that pulses with the music beat' },
  { id: 'cinematic', ic: '🎬', te: 'సినిమాటిక్',  en: 'Cinematic',   d: 'Slow zoom and pan on every photo, soft dark edges' },
  { id: 'classic',   ic: '📜', te: 'క్లాసిక్',    en: 'Classic',     d: 'Simple fade, no effects' },
]

export default function Studio() {
  const media = useMedia()
  const [msg, setMsg] = useState('')
  const [aspect, setAspect] = useState('portrait')
  const [audio, setAudio] = useState(null)
  const [audioUrl, setAudioUrl] = useState('')
  const [audioDur, setAudioDur] = useState(0)
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
  const pickAudio = async (file) => {
    setAudio(file || null); setAudioDur(0); setStartAt(0)
    if (!file) return
    try { setAudioDur(await audioDuration(file)) } catch { setMsg('Could not read this audio file. Try an mp3 or m4a.') }
  }
  useEffect(() => {
    if (!audio) { setAudioUrl(''); return }
    const u = URL.createObjectURL(audio); setAudioUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [audio])
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const abortRef = useRef(null)
  const playerRef = useRef(null)
  const [blurBg, setBlurBg] = useState(false)
  const [vstyle, setVstyle] = useState('festive')
  const [beatSync, setBeatSync] = useState(true)
  const [fxAmt, setFxAmt] = useState(60)
  // WhatsApp Status mode: 9:16, 720x1280, H.264 Baseline/Main L3.1 + AAC .mp4, short length, small file, safe caption area
  const [statusMode, setStatusMode] = useState(true)
  const [statusLen, setStatusLen] = useState(30)
  const [startAt, setStartAt] = useState(0)
  // the invitation title shown on the first and last card of the video
  const [inviteEn, setInviteEn] = useState('Sakha’s Wedding Invitation')
  const [inviteTe, setInviteTe] = useState('శాఖ వివాహ ఆహ్వానం')
  // Standard 720p is safe for phones, HD 1080p for laptops
  const [quality, setQuality] = useState(isMobile ? 'sd' : 'hd')
  useEffect(() => {
    try {
      if (localStorage.getItem(FLAG)) {
        localStorage.removeItem(FLAG); setQuality('sd')
        setMsg('The last attempt stopped (the phone ran out of memory). Quality is now Standard 720p. Try again and keep the screen on.')
      }
    } catch {}
  }, [])

  // Photos from config.js (public/images). First path that loads is used.
  const [cfg, setCfg] = useState({ couple: null, bride: null, groom: null })
  useEffect(() => {
    let off = false
    ;(async () => {
      const c = {
        couple: await firstWorking(WEDDING.coupleImg),
        bride: await firstWorking(WEDDING.brideImg),
        groom: await firstWorking(WEDDING.groomImg),
      }
      if (!off) setCfg(c)
    })()
    return () => { off = true }
  }, [])
  // Uploaded photo wins; otherwise the website photo is used
  const eff = {
    couple: media.couple || cfg.couple,
    bride: media.bride || cfg.bride,
    groom: media.groom || cfg.groom,
  }

  const [extras, setExtras] = useState(media.extras)
  const MAXX = 60
  const store = (next, ex) => {
    if (saveMedia({ ...next, extras: ex })) setMsg('')
    else if (saveMedia({ ...next, extras: [] })) setMsg('All photos are kept for this video, but there are too many to remember after you refresh.')
    else setMsg('Browser storage is full. Remove a photo and try again.')
  }
  const save = (next) => store(next, extras)
  const setSlot = async (key, file) => { if (file) save({ ...media, [key]: await resizeFile(file) }) }
  const addExtras = async (files) => {
    const list = [...files].slice(0, Math.max(0, MAXX - extras.length))
    const out = []
    for (let k = 0; k < list.length; k++) {
      setMsg(`Adding photo ${k + 1} of ${list.length}…`)
      try { out.push(await resizeFile(list[k], isMobile ? 1280 : 1600)) } catch {}
    }
    const next = [...extras, ...out]
    setExtras(next); setMsg(''); store(media, next)
  }
  // Divine blessings: images of the Lords (minimum 3). They come right after the invitation card.
  const gods = media.gods || []
  const MAXG = 8
  const addGods = async (files) => {
    const list = [...files].slice(0, Math.max(0, MAXG - gods.length))
    const out = []
    for (let k = 0; k < list.length; k++) {
      setMsg(`Adding image ${k + 1} of ${list.length}…`)
      try { out.push(await resizeFile(list[k], isMobile ? 1280 : 1600)) } catch {}
    }
    setMsg(''); save({ ...media, gods: [...gods, ...out] })
  }
  const removeGod = (i) => save({ ...media, gods: gods.filter((_, j) => j !== i) })
  const godsOk = gods.length === 0 || gods.length >= 3
  const removeExtra = (i) => { const next = extras.filter((_, j) => j !== i); setExtras(next); store(media, next) }

  // Every photo that will go in the video, in order, without duplicates
  const photoList = () => {
    const list = []
    const seen = new Set()
    const add = (src, role, name, sacred) => { if (src && !seen.has(src)) { seen.add(src); list.push({ src, role, name, sacred: !!sacred }) } }
    // order in the video: invitation card, then the blessings, then the couple and the rest
    gods.forEach((g) => add(g, 'దైవ ఆశీస్సులు', '', true))
    add(eff.couple, 'Together', '')
    add(eff.bride, 'Bride', WEDDING.bride)
    add(eff.groom, 'Groom', WEDDING.groom)
    extras.forEach((x) => add(x, '', ''))
    return list
  }
  const photoCount = photoList().length

  // ----- length of the video -----
  // WhatsApp Status: a short clip (30 s works on every WhatsApp version, 60 s on newer ones) taken from the chosen part of the song
  const portraitNow = statusMode ? true : aspect === 'portrait'
  const hdNow = statusMode ? false : quality === 'hd'
  const vidLen = statusMode
    ? (audio && audioDur ? Math.min(statusLen, audioDur) : Math.min(statusLen, (photoCount + 2) * 4))
    : (audioDur || 0)                                   // 0 = no fixed length (no song)
  const maxStart = statusMode && audioDur ? Math.max(0, audioDur - vidLen) : 0
  const start = Math.min(startAt, maxStart)
  // WhatsApp Status: about 2 to 2.5 Mbps video, so the file is small and downloads fast for every contact
  const statusBps = vidLen ? Math.max(1200000, Math.min(2500000, Math.floor((11e6 * 8) / vidLen - 96000))) : 2200000
  const estMB = vidLen ? (((statusBps + 96000) * vidLen) / 8 / 1e6) : 0
  const autoPick = async () => { if (audio && vidLen) { try { setStartAt(await audioPeak(audio, vidLen)) } catch {} } }
  const listen = () => { const a = playerRef.current; if (a) { a.currentTime = start; a.play() } }
  const onPlayerTime = () => { const a = playerRef.current; if (a && statusMode && a.currentTime >= start + vidLen) a.pause() }

  // Fit the photos inside the length: title and ending get a few seconds, photos share the rest.
  // A photo never stays shorter than 1.8 s, so for short clips only the first photos are used.
  const plan = (dur, n) => {
    const td = Math.min(4, Math.max(2, dur * 0.1))
    const mid = Math.max(1, dur - 2 * td)
    const want = Math.max(n, Math.round(mid / 4.5))
    const count = Math.max(1, Math.min(want, Math.floor(mid / 1.8)))
    return { td, count, per: mid / count }
  }
  const planInfo = vidLen && photoCount > 0 ? plan(vidLen, photoCount) : null

  // preview = a quick 9 second sample (first 3 photos, no music) so you can see the style before the full video
  const makeVideo = async (preview = false) => {
    if (result && result.url) URL.revokeObjectURL(result.url)
    const ctl = new AbortController(); abortRef.current = ctl
    try { localStorage.setItem(FLAG, '1') } catch {}
    setBusy(true); setResult(null); setProgress(0); setMsg('')
    try {
      const portrait = portraitNow
      const hd = hdNow && !preview
      const W = preview ? (portrait ? 576 : 1024) : portrait ? (hd ? 1080 : 720) : (hd ? 1920 : 1280)
      const H = preview ? (portrait ? 1024 : 576) : portrait ? (hd ? 1920 : 1280) : (hd ? 1080 : 720)
      const when = `${WEDDING.dayName}, ${WEDDING.dateText}`
      const gold = '#f1d57a'
      const gan = await firstWorking(['/images/Ganesh.png'])
      const ganesh = gan ? fitImage(await loadImg(gan), 400, 400) : null
      const en = (inviteEn || '').trim(), te = (inviteTe || '').trim()
      const slides = [{ kind: 'text', ganesh, lines: [
        { text: '|| శ్రీ గణేశాయ నమః ||', size: 0.034, y: 0.3, tel: true, color: gold },
        ...(te ? [{ text: te, size: 0.042, y: 0.35, tel: true, color: '#ffd0a8' }] : [{ text: 'శుభ లగ్న పత్రిక', size: 0.04, y: 0.35, tel: true, color: '#ffd0a8' }]),
        ...(en ? [{ text: en, size: 0.056, y: 0.415, script: true, color: gold }] : [{ text: 'WEDDING INVITATION', size: 0.03, y: 0.415, color: gold }]),
        { text: 'Save the Date', size: 0.12, y: 0.5, script: true, color: gold },
        { text: WEDDING.bride, size: 0.046, y: 0.61 },
        { text: '&', size: 0.08, y: 0.662, script: true, color: gold },
        { text: WEDDING.groom, size: 0.046, y: 0.715 },
        { text: when, size: 0.04, y: 0.79, color: gold },
        { text: `${WEDDING.venue}, ${WEDDING.address}`, size: 0.028, y: 0.84, color: '#ffe9c4' }] }]
      const plist = photoList().slice(0, preview ? 3 : 999)
      for (let k = 0; k < plist.length; k++) {
        const p = plist[k]
        setMsg(`Preparing photo ${k + 1} of ${plist.length}…`)
        try { slides.push({ kind: 'photo', img: fitImage(await loadImg(p.src), W, H), role: p.role, name: p.name, safe: statusMode, sacred: p.sacred }) }
        catch { /* skip a file that cannot be read */ }
        await new Promise((r) => setTimeout(r, 0))   // keep the page responsive
      }
      setMsg('')
      slides.push({ kind: 'text', lines: [
        { text: 'శుభమస్తు', size: 0.05, y: 0.24, tel: true, color: gold },
        { text: 'With Love & Regards', size: 0.085, y: 0.325, script: true, color: gold },
        ...(en ? [{ text: en, size: 0.05, y: 0.41, script: true, color: '#ffd0a8' }] : []),
        { text: WEDDING.venue, size: 0.05, y: 0.52 },
        { text: `${WEDDING.address}`, size: 0.036, y: 0.585, color: '#e6cfa8' },
        { text: when, size: 0.045, y: 0.67, color: gold },
        { text: 'Your gracious presence will make it memorable', size: 0.031, y: 0.78, color: '#ffe9c4' }] })

      let seq = slides
      const title = slides[0], end = slides[slides.length - 1], photos = slides.slice(1, -1)
      if (preview) {
        seq = [{ ...title, dur: 1.6 }, ...photos.map((x) => ({ ...x, dur: 2.4 })), { ...end, dur: 1.6 }]
      } else if (vidLen && photos.length) {
        const { td, count, per } = plan(vidLen, photos.length)
        seq = [{ ...title, dur: td }, ...Array.from({ length: count }, (_, k) => ({ ...photos[k % photos.length], dur: per })), { ...end, dur: td }]
      }
      const st = statusMode && !preview
      const r = await buildVideo({
        slides: seq, audioFile: preview ? null : audio, audioOffset: preview ? 0 : start,
        duration: preview ? undefined : vidLen || undefined, W, H,
        onProgress: setProgress, signal: ctl.signal, blurBg, status: st,
        bitrate: preview ? 4000000 : statusMode ? statusBps : hd ? 12000000 : 6000000, fps: preview ? 24 : statusMode ? 30 : hd ? 30 : 25,
        style: { ...VIDEO_STYLES[vstyle], amt: fxAmt / 100 }, beatSync: !preview && !!audio && beatSync,
      })
      setResult({ ...r, preview })
    } catch (e) { setMsg(e?.message === 'Cancelled' ? 'Video creation cancelled. You can try again.' : 'Could not create the video: ' + (e?.message || 'unsupported browser. Try Chrome.')) }
    abortRef.current = null
    try { localStorage.removeItem(FLAG) } catch {}
    setBusy(false)
  }
  const shareVideo = async () => {
    try {
      const b = await (await fetch(result.url)).blob()
      const f = new File([b], 'sakha-wedding-invitation.mp4', { type: 'video/mp4' })
      if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: inviteEn || 'Wedding Invitation' })
    } catch {}
  }
  const canShare = typeof navigator !== 'undefined' && !!navigator.canShare
  const close = closeStudio
  const hasPhotos = photoCount > 0

  const Slot = ({ k, label }) => (
    <div className="slot">
      <div className="thumb">{eff[k] ? <img src={eff[k]} alt={label} /> : <span>{label}</span>}</div>
      <label className="btn ghost sm">{media[k] ? 'Change' : 'Upload'}
        <input type="file" accept="image/*" hidden onChange={(e) => setSlot(k, e.target.files[0])} />
      </label>
      {!media[k] && cfg[k] && <span className="s-note">Using website photo</span>}
      {media[k] && <>
        <a className="lnk" href={media[k]} download={`${k}.jpg`}>Download {k}.jpg</a>
        <button className="lnk" onClick={() => save({ ...media, [k]: null })}>Remove</button>
      </>}
    </div>
  )

  return (
    <div className="studio"><div className="s-in">
      <div className="s-top"><h1 className="script gold">Invitation Studio</h1><button className="btn ghost sm" onClick={close}>Close ✕</button></div>
      {msg && <div className="s-msg">{msg}</div>}

      <div className="s-card">
        <h2>1 · Photos</h2>
        <div className="slots">
          <Slot k="bride" label="Bride" /><Slot k="groom" label="Groom" /><Slot k="couple" label="Couple (optional)" />
        </div>
        <h3>Divine blessings: images of the Lords (minimum 3, up to 8)</h3>
        <p className="s-note">These play right after the invitation card and before the bride and groom, in a golden glow. Add at least 3, or leave empty to skip.</p>
        <div className="extras">
          {gods.map((x, i) => (
            <div className="ex" key={i}><img src={x} alt="" />
              <button onClick={() => removeGod(i)}>×</button></div>
          ))}
          {gods.length < MAXG && <label className="ex add">＋<input type="file" accept="image/*" multiple hidden onChange={(e) => addGods(e.target.files)} /></label>}
        </div>
        {!godsOk && <p className="s-msg">Add {3 - gods.length} more image{3 - gods.length > 1 ? 's' : ''} (minimum 3), or remove these to skip the blessings.</p>}
        <h3>More photos for the video (up to 60)</h3>
        <div className="extras">
          {extras.map((x, i) => (
            <div className="ex" key={i}><img src={x} alt="" />
              <button onClick={() => removeExtra(i)}>×</button></div>
          ))}
          {extras.length < MAXX && <label className="ex add">＋<input type="file" accept="image/*" multiple hidden onChange={(e) => addExtras(e.target.files)} /></label>}
        </div>
        <p className="s-note">Total photos for the video: <b>{photoCount}</b></p>
      </div>

      <div className="s-card">
        <h2>2 · Invitation text and style</h2>
        <h3>Invitation title (shown at the start and the end of the video)</h3>
        <input type="text" value={inviteEn} onChange={(e) => setInviteEn(e.target.value)} placeholder="Sakha’s Wedding Invitation" />
        <input type="text" value={inviteTe} onChange={(e) => setInviteTe(e.target.value)} placeholder="తెలుగు శీర్షిక (optional)" />
        <h3>Video style (template)</h3>
        <p className="s-note">Pick a look. The effects run through the whole video, and with a song the photos change <b>on the beat</b>.</p>
        <div className="vs-grid">
          {STYLE_LIST.map((s) => (
            <button key={s.id} type="button" className={'vs-chip' + (vstyle === s.id ? ' on' : '')} onClick={() => setVstyle(s.id)}>
              <span className="vs-ic">{s.ic}</span><b>{s.te}</b><i>{s.en}</i><small>{s.d}</small>
            </button>
          ))}
        </div>
        <div className="vs-row">
          <label><input type="checkbox" checked={beatSync} onChange={(e) => setBeatSync(e.target.checked)} /> 🥁 Change photos on the music beat (when you add a song)</label>
          <label className="vs-rng">✨ Effects amount: <b>{fxAmt}%</b>
            <input type="range" min="0" max="100" value={fxAmt} onChange={(e) => setFxAmt(+e.target.value)} />
          </label>
        </div>
      </div>

      <div className="s-card">
        <h2>3 · Create video</h2>

        <div className="vs-row">
          <label><input type="checkbox" checked={statusMode} onChange={(e) => setStatusMode(e.target.checked)} /> 📱 <b>WhatsApp Status mode</b> (recommended)</label>
        </div>
        {statusMode ? <>
          <p className="s-note">Made for WhatsApp Status: full-screen 9:16 (720×1280), standard .mp4 (H.264 Baseline/Main + AAC), a small file at a steady bitrate, and captions kept clear of the top and bottom bars. It plays on old and new phones.</p>
          <div className="vs-row">
            <label><input type="radio" checked={statusLen === 30} onChange={() => { setStatusLen(30); setStartAt(0) }} /> 30 seconds (recommended: downloads and plays for every contact)</label>
            <label><input type="radio" checked={statusLen === 60} onChange={() => { setStatusLen(60); setStartAt(0) }} /> 60 seconds (only if all your contacts have new WhatsApp)</label>
          </div>
        </> : <div className="s-row">
          <label><input type="radio" checked={aspect === 'portrait'} onChange={() => setAspect('portrait')} /> Portrait 9:16 (Reels)</label>
          <label><input type="radio" checked={aspect === 'landscape'} onChange={() => setAspect('landscape')} /> Landscape 16:9</label>
          <label><input type="radio" checked={quality === 'sd'} onChange={() => setQuality('sd')} /> Standard 720p (best for phones, small file)</label>
          <label><input type="radio" checked={quality === 'hd'} onChange={() => setQuality('hd')} /> HD 1080p (best on laptop, uses more memory)</label>
        </div>}
        <div className="s-row">
          <label><input type="checkbox" checked={blurBg} onChange={(e) => setBlurBg(e.target.checked)} /> Soft blurred background behind photos (off = clean dark background)</label>
        </div>

        <p className="s-note">Optional music: choose an audio file you have the right to use (mp3, m4a or wav). {statusMode ? 'The video uses one part of the song and fades it in and out softly.' : 'The video length will match the song.'}</p>
        <input type="file" accept="audio/*" onChange={(e) => pickAudio(e.target.files[0])} />
        {audio && !audioDur && <p className="s-note">Reading song length…</p>}
        {audio && audioDur > 0 && statusMode && <>
          <p className="s-note">🎵 Song length <b>{fmt(audioDur)}</b>. The video uses <b>{fmt(start)}</b> to <b>{fmt(start + vidLen)}</b>.</p>
          {maxStart > 1 && <input type="range" min="0" max={Math.floor(maxStart)} step="1" value={Math.floor(start)} onChange={(e) => setStartAt(+e.target.value)} style={{ width: '100%' }} />}
          <div className="vs-btns">
            {maxStart > 1 && <button type="button" className="btn ghost sm" onClick={autoPick}>✨ Auto-pick the best part</button>}
            <button type="button" className="btn ghost sm" onClick={listen}>▶ Listen to this part</button>
          </div>
          <audio ref={playerRef} src={audioUrl} controls onTimeUpdate={onPlayerTime} style={{ width: '100%', marginTop: 8 }} />
        </>}
        {audio && audioDur > 0 && !statusMode && <p className="s-note">🎵 Song length <b>{fmt(audioDur)}</b>. The video will be exactly this long.{audioDur > 240 && ' Keep this tab open until it finishes.'}</p>}
        {planInfo && <p className="s-note">
          Video length <b>{fmt(vidLen)}</b>.{' '}
          {planInfo.count >= photoCount
            ? `All ${photoCount} photos are used, each shown for about ${planInfo.per.toFixed(1)} seconds${planInfo.count > photoCount ? ' (repeated to fill the video)' : ''}.`
            : `Only the first ${planInfo.count} of your ${photoCount} photos fit this length (each photo needs at least 2 seconds). ${statusMode ? 'Choose 60 seconds to fit more.' : ''}`}
          {statusMode && <> Expected file size about <b>{estMB.toFixed(1)} MB</b>.</>}
        </p>}

        <div className="vs-btns">
          <button className="btn" disabled={busy || !hasPhotos || !godsOk || (audio && !audioDur)} onClick={() => makeVideo(false)}>{busy ? `Creating… ${Math.round(progress * 100)}%` : statusMode ? '📱 Create WhatsApp Status video' : '🎬 Create Video'}</button>
          <button className="btn ghost" disabled={busy || !hasPhotos || !godsOk} onClick={() => makeVideo(true)}>▶ Quick preview (9 sec)</button>
        </div>
        {busy && <><div className="bar"><i style={{ width: progress * 100 + '%' }} /></div><p className="s-note">Keep this tab open until it finishes. Do not refresh the page.</p><button className="btn ghost sm" onClick={() => abortRef.current && abortRef.current.abort()}>Cancel</button></>}
        {result && <div className="res">
          <video src={result.url} controls playsInline />
          {result.preview && <p className="s-note">This is only a 9 second preview of the <b>{STYLE_LIST.find((s) => s.id === vstyle)?.en}</b> style (first 3 photos, no music). Press Create Video for the full video.</p>}
          {!result.preview && result.beats > 3 && beatSync && <p className="s-note">🥁 {result.beats} music beats found. Photos change on the beat.</p>}
          {!result.preview && result.size > 0 && <p className="s-note">File size <b>{(result.size / 1e6).toFixed(1)} MB</b> · format <b>.{result.ext}</b></p>}
          {result.info && <p className="s-note">Video check: {result.info}</p>}
          {result.silent && audio && <p className="s-msg">This browser cannot create the music track (AAC), so the video was made without music and it plays everywhere. For music, create the video in Chrome on a computer or an Android phone, or add music inside WhatsApp Status.</p>}
          {!result.preview && result.ext === 'webm' && <p className="s-msg">This browser could not make a normal .mp4, so it recorded a .webm file. Most phones and WhatsApp cannot play .webm. Please open this page in Chrome (on a computer or an Android phone), tap Create again, and keep the screen on.</p>}
          {!result.preview && statusMode && result.size > 12e6 && <p className="s-msg">This file is over 12 MB, so it may download slowly or fail for contacts on weak networks. Choose the 30 second length, or use fewer photos.</p>}
          <a className="btn" href={result.url} download={`sakha-wedding-invitation${result.preview ? '-preview' : ''}.${result.ext}`}>⬇ Download {result.preview ? 'preview' : 'video'} (.{result.ext})</a>
          {!result.preview && canShare && result.ext === 'mp4' && <button type="button" className="btn ghost" style={{ marginLeft: 10 }} onClick={shareVideo}>Share to WhatsApp</button>}
          {!result.preview && statusMode && <p className="s-note">To post it: download the video, open WhatsApp, go to <b>Status</b>, tap <b>+</b>, and choose the video from your gallery.</p>}
        </div>}
      </div>
    </div></div>
  )
}