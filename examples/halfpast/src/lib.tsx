import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(' ')
/** True once the element has entered the viewport (or live, with once = false). */
export function useSeen<T extends Element = HTMLDivElement>(threshold = .15, once = true) {
  const ref = useRef<T>(null), [on, set] = useState(false)
  useEffect(() => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); if (once) o.disconnect() } else if (!once) set(false) }, { threshold }); ref.current && o.observe(ref.current); return () => o.disconnect() }, [threshold, once])
  return [ref, on] as const
}
/** Index that advances by itself while `on`; choosing one restarts its timer. */
export function useSteps(n: number, ms: number, on: boolean) {
  const [s, set] = useState({ i: 0, k: 0 })
  useEffect(() => { if (!on || reduced()) return; const t = setTimeout(() => set(v => ({ i: (v.i + 1) % n, k: v.k + 1 })), ms); return () => clearTimeout(t) }, [s, on, n, ms])
  return [s.i, (i: number) => set(v => ({ i, k: v.k + 1 })), s.k] as const
}
export function useScroll(fn: () => void) { const f = useRef(fn); f.current = fn; useEffect(() => { let q = 0; const g = () => { q ||= requestAnimationFrame(() => { q = 0; f.current() }) }; f.current(); addEventListener('scroll', g, { passive: true }); addEventListener('resize', g); return () => { removeEventListener('scroll', g); removeEventListener('resize', g) } }, []) }
export const Avatar = ({ n, size = 32, c }: { n: string; size?: number; c?: string }) => { const p = ['#c2410c', '#0f766e', '#4338ca', '#a16207', '#9d174d', '#15803d'], h = [...n].reduce((a, x) => a + x.charCodeAt(0), 0); return <span aria-hidden className="inline-grid shrink-0 place-items-center rounded-full font-semibold text-white" style={{ width: size, height: size, background: c || p[h % p.length], fontSize: size * .42 }}>{n[0]}</span> }
export const style = (o: Record<string, string | number>) => o as CSSProperties
export type Kids = { children?: ReactNode; className?: string }
