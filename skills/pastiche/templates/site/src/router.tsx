import { type AnchorHTMLAttributes, type ReactNode, useSyncExternalStore } from 'react'
/* Real addresses (/pricing) on a static host, hash addresses (#/pricing) in the one-file preview. */
const hash = import.meta.env.MODE === 'one'
const read = () => (hash ? location.hash.slice(1) || '/' : location.pathname).replace(/(.)\/$/, '$1')
const heard = new Set<() => void>(), tell = () => heard.forEach(f => f())
addEventListener(hash ? 'hashchange' : 'popstate', tell)
export const go = (to: string) => { if (hash) location.hash = to; else { history.pushState(null, '', to); tell() } scrollTo({ top: 0, behavior: 'instant' }) }
export const useAddress = () => useSyncExternalStore(f => { heard.add(f); return () => heard.delete(f) }, read)
export const Link = ({ to, ...p }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...p} href={(hash ? '#' : '') + to} onClick={e => { p.onClick?.(e); if (e.metaKey || e.ctrlKey || e.shiftKey || e.defaultPrevented) return; e.preventDefault(); go(to) }} />
export type Route = { path: string; title: string; el: (p: Record<string, string>) => ReactNode }
/** '/features/:slug' gives { slug }. The first route that fits wins. */
export function match(routes: Route[], at: string) { for (const r of routes) { const a = r.path.split('/'), b = at.split('/'), p: Record<string, string> = {}; if (a.length === b.length && a.every((s, i) => s.startsWith(':') ? (p[s.slice(1)] = decodeURIComponent(b[i])) : s === b[i])) return { r, p } } }
