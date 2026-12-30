import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'
/* Needs React and Tailwind. Theme names used: shadow-card, ease-hp. */
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(' ')
/** True once the element has entered the viewport (or live, with once = false). */
export function useSeen<T extends Element = HTMLDivElement>(threshold = .15, once = true) {
  const ref = useRef<T>(null), [on, set] = useState(false)
  useEffect(() => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); if (once) o.disconnect() } else if (!once) set(false) }, { threshold }); if (ref.current) o.observe(ref.current); return () => o.disconnect() }, [threshold, once])
  return [ref, on] as const
}
/* A scripted demo is a pure function of one time t, in seconds. */
export const clamp = (v: number) => Math.max(0, Math.min(1, v))
export const linear = (x: number) => x
export const out = (x: number) => 1 - (1 - x) ** 3
export const expo = (x: number) => x >= 1 ? 1 : 1 - 2 ** (-10 * x)
export const inOut = (x: number) => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2
/** 0 before a, 1 after a + d. */
export const ramp = (t: number, a: number, d = .25, e = out) => e(clamp((t - a) / d))
/** Visible from a to b, with a fade of d at each end. */
export const win = (t: number, a: number, b = 1e9, d = .2) => ramp(t, a, d) * (1 - ramp(t, b - d, d, linear))
/** Position along [time, x, y, duration] stops. */
export const path = (t: number, stops: [number, number, number, number][]) => { let [, x, y] = stops[0]; for (const [a, X, Y, d] of stops.slice(1)) { const k = ramp(t, a, d, inOut); x += (X - x) * k; y += (Y - y) * k } return [x, y] as const }
export const typed = (s: string, t: number, a: number, d: number) => s.slice(0, Math.round(s.length * clamp((t - a) / d)))
/** Runs only while on screen. loop: wraps at `total`; otherwise plays once and stops there. */
export function useClock(total: number, still: number, loop = true, threshold = .25) {
  const [ref, on] = useSeen(threshold, false), [t, set] = useState(() => reduced() ? still : 0), cur = useRef(t), [paused, pause] = useState(false)
  useEffect(() => {
    if (!on || paused || reduced()) return
    let id = 0, last = performance.now()
    const f = (n: number) => {
      cur.current += Math.max(0, Math.min(.1, (n - last) / 1000)); last = n
      if (loop) cur.current %= total
      else if (cur.current >= total) { cur.current = total; set(total); return }
      set(cur.current); id = requestAnimationFrame(f)
    }
    id = requestAnimationFrame(f)
    return () => cancelAnimationFrame(id)
  }, [on, paused, total, loop])
  return { ref, t, seek: (v: number) => { cur.current = v; set(reduced() ? v + still : v) }, paused, toggle: () => pause(p => !p) }
}
/** Fixed-size stage scaled to its container; below `min` it crops around `focus` instead of shrinking further. */
export function Stage({ w, h, min = .5, focus = .5, children, label, className }: { w: number; h: number; min?: number; focus?: number; children: ReactNode; label: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null), [cw, set] = useState(w)
  useEffect(() => { const o = new ResizeObserver(([e]) => set(e.contentRect.width)); if (ref.current) o.observe(ref.current); return () => o.disconnect() }, [])
  const s = Math.min(1, Math.max(min, cw / w)), slack = Math.max(0, w * s - cw)
  return <div ref={ref} role="img" aria-label={label} className={cx('relative overflow-hidden', className)} style={{ height: h * s }}><div aria-hidden inert className="absolute top-0 left-0 origin-top-left text-left transition-transform duration-500 ease-hp select-none" style={{ width: w, height: h, transform: `translateX(${-slack * focus}px) scale(${s})` }}>{children}</div></div>
}
export const At = ({ x, y, w, h, o = 1, dy = 0, s, className, children }: { x: number; y: number; w?: number; h?: number; o?: number; dy?: number; s?: CSSProperties; className?: string; children?: ReactNode }) => o <= 0 ? null : <div className={cx('absolute', className)} style={{ left: x, top: y, width: w, height: h, opacity: o, transform: dy ? `translateY(${dy}px)` : undefined, ...s }}>{children}</div>
export const Pointer = ({ x, y, o, press }: { x: number; y: number; o: number; press: boolean }) => <At x={x} y={y} o={o} className="z-30"><svg width="20" height="22" viewBox="0 0 20 22" style={{ transform: press ? 'scale(.86)' : 'none' }}><path d="M2 1.5 17 11l-6.6 1.5L7 19z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg></At>
export const Spin = () => <svg width="14" height="14" viewBox="0 0 14 14" className="animate-spin"><circle cx="7" cy="7" r="5.5" fill="none" stroke="#c9cdd3" strokeWidth="1.6" /><path d="M7 1.5A5.5 5.5 0 0 1 12.5 7" fill="none" stroke="#242424" strokeWidth="1.6" strokeLinecap="round" /></svg>
export const Pause = ({ paused, toggle }: { paused: boolean; toggle: () => void }) => <button onClick={toggle} aria-label={paused ? 'Play the demo' : 'Pause the demo'} className="absolute right-3 bottom-3 z-40 grid size-8 place-items-center rounded-full bg-white/85 opacity-0 shadow-card transition-opacity duration-150 group-hover:opacity-100 focus-visible:opacity-100"><svg width="10" height="10" viewBox="0 0 10 10">{paused ? <path d="M2 0l8 5-8 5z" /> : <path d="M1 0h3v10H1zM6 0h3v10H6z" />}</svg></button>
