import { useEffect, useState } from 'react'

/* /card page. Works as /card (dev server, Vercel with vercel.json) and as #card (any static host). */
const isCard = () => /\/card\/?$/.test(location.pathname) || location.hash === '#card'
const EVENTS = ['popstate', 'hashchange', 'card-nav']

export function useIsCardPage() {
  const [v, setV] = useState(isCard)
  useEffect(() => {
    const f = () => setV(isCard())
    EVENTS.forEach((e) => window.addEventListener(e, f))
    return () => EVENTS.forEach((e) => window.removeEventListener(e, f))
  }, [])
  return v
}
export function openCard() {
  history.pushState(null, '', '/card')
  window.dispatchEvent(new Event('card-nav'))
  window.scrollTo(0, 0)
}
export function closeCard(to = '/') {
  history.pushState(null, '', to)
  window.dispatchEvent(new Event('card-nav'))
}