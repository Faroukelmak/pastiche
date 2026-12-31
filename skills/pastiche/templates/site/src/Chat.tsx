import { ArrowUp, MessageCircle, X } from 'lucide-react'
import { type FormEvent, useEffect, useRef, useState } from 'react'
/* The look and the motion of a chatbot, nothing behind it: the conversation is written in `script`.
   Replace the numbers with the measured ones: time before typing, typing time, time per word, window size, opening. */
const T = { think: 450, dots: 1100, word: 45, open: 200 }
type Reply = { say: string; next?: string[] }
const script: Record<string, Reply> = {
  hello: { say: 'Hello! I am a sample assistant. What would you like to know?', next: ['How does it work?', 'What does it cost?'] },
  'How does it work?': { say: 'You choose a page, change the words and publish it. The three steps are shown on the home page.', next: ['What does it cost?', 'Can I see an example?'] },
  'What does it cost?': { say: 'This is a demonstration, so there is no real price list.', next: ['How does it work?', 'Can I see an example?'] },
  'Can I see an example?': { say: 'You are looking at one: this window, its typing dots and its answers were all rebuilt from measurements.', next: ['How does it work?'] },
  '*': { say: 'I only know a few written answers here. Try one of these.', next: ['How does it work?', 'What does it cost?'] } }
type Line = { me?: boolean; text: string }
export function Chat() {
  const [on, set] = useState(false), [lines, add] = useState<Line[]>([]), [state, setState] = useState<'' | 'think' | 'dots' | 'say'>(''), [next, setNext] = useState<string[]>([]), end = useRef<HTMLDivElement>(null), timers = useRef<number[]>([]), field = useRef<HTMLInputElement>(null)
  const later = (f: () => void, ms: number) => timers.current.push(window.setTimeout(f, ms)), stop = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  const answer = (key: string) => { const r = script[key] ?? script['*'], words = r.say.split(' '); setNext([]); setState('think'); later(() => setState('dots'), T.think)
    later(() => { setState('say'); add(l => [...l, { text: words[0] }]); words.slice(1).forEach((_, i) => later(() => add(l => [...l.slice(0, -1), { text: words.slice(0, i + 2).join(' ') }]), T.word * (i + 1))); later(() => { setState(''); setNext(r.next ?? []) }, T.word * words.length + 150) }, T.think + T.dots) }
  const ask = (text: string) => { if (state) return; add(l => [...l, { me: true, text }]); answer(text) }
  const send = (e: FormEvent) => { e.preventDefault(); const v = field.current!.value.trim(); if (v && !state) { field.current!.value = ''; ask(v) } }
  useEffect(() => { if (on) { if (!lines.length) answer('hello'); field.current?.focus() } const k = (e: KeyboardEvent) => e.key === 'Escape' && set(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [on])
  useEffect(() => stop, [])
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [lines, state, next])
  return <div className="pointer-events-none fixed right-5 bottom-5 z-50 flex flex-col items-end *:pointer-events-auto">
    <section aria-label="Assistant" aria-hidden={!on} inert={!on} className="mb-3 flex h-[min(520px,calc(100dvh-110px))] w-[min(368px,calc(100vw-40px))] origin-bottom-right flex-col overflow-hidden rounded-2xl bg-white shadow-[0_0_0_1px_rgb(0_0_0/.08),0_24px_48px_-16px_rgb(0_0_0/.28)] transition-[opacity,scale,visibility] ease-pop" style={{ transitionDuration: T.open + 'ms', opacity: +on, scale: on ? '1' : '.95', visibility: on ? 'visible' : 'hidden' }}>
      <header className="flex h-14 items-center gap-2.5 border-b border-line px-4 text-sm font-medium"><i className="size-2 rounded-full bg-[#22c55e]" />Assistant<span className="ml-auto text-xs font-normal text-muted">Sample answers</span></header>
      <div role="log" aria-live="polite" className="flex flex-1 flex-col gap-2 overflow-y-auto p-4 text-sm leading-5">{lines.map((l, i) => <p key={i} className={'max-w-[82%] animate-[rise_.2s_ease-out] rounded-2xl px-3.5 py-2 ' + (l.me ? 'self-end rounded-br-md bg-ink text-white' : 'rounded-bl-md bg-field')}>{l.text}</p>)}
        {(state === 'think' || state === 'dots') && <p aria-label="Writing" className={'flex h-9 w-14 items-center justify-center gap-1 rounded-2xl rounded-bl-md bg-field transition-opacity duration-150 ' + (state === 'dots' ? '' : 'opacity-0')}>{[0, 1, 2].map(i => <i key={i} className="size-1.5 rounded-full bg-muted" style={{ animation: `dot 1.1s ${i * .15}s infinite` }} />)}</p>}
        {next.length > 0 && <div className="mt-1 flex flex-wrap gap-1.5">{next.map(q => <button key={q} onClick={() => ask(q)} className="animate-[rise_.2s_ease-out] rounded-full px-3 py-1.5 text-[13px] shadow-card transition-colors duration-150 hover:bg-field">{q}</button>)}</div>}<div ref={end} /></div>
      <form onSubmit={send} className="flex items-center gap-2 border-t border-line p-3"><input ref={field} aria-label="Message" placeholder="Write a message" autoComplete="off" className="h-9 min-w-0 flex-1 rounded-full bg-field px-4 text-sm outline-none focus:shadow-[inset_0_0_0_1px_var(--color-ink)]" /><button aria-label="Send" className="grid size-9 place-items-center rounded-full bg-ink text-white transition-opacity duration-150 hover:opacity-85"><ArrowUp size={16} /></button></form></section>
    <button aria-label={on ? 'Close the assistant' : 'Open the assistant'} aria-expanded={on} onClick={() => set(!on)} className="grid size-13 place-items-center rounded-full bg-ink text-white shadow-[0_8px_24px_-8px_rgb(0_0_0/.5)] transition-[scale] duration-150 hover:scale-105 active:scale-95">{on ? <X size={20} /> : <MessageCircle size={20} />}</button></div> }
