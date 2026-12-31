import { Building2, ChevronRight, Cloud, Feather, Hexagon, Leaf, Moon, Mountain, Sun, Triangle, Users, Waves, Zap } from 'lucide-react'
import { cx, type Kids, useSeen } from './lib'

/* Parts shared by every page. */
/* Reference: opacity 0→1, y 24→0, 600 ms cubic-bezier(.19,1,.22,1), 60 ms per item. */
export const Reveal = ({ i = 0, className, children }: Kids & { i?: number }) => { const [ref, on] = useSeen(.1); return <div ref={ref} className={cx('rv transition-[opacity,transform] duration-600 ease-hp', !on && 'opacity-0', className)} style={{ transform: on ? 'none' : 'translateY(24px)', transitionDelay: i * 60 + 'ms' }}>{children}</div> }
export const Section = ({ children, className, id, name }: Kids & { id?: string; name: string }) => <section id={id} data-s={name} className={cx('mx-auto w-full max-w-[1320px] scroll-mt-0 px-3.5 py-32 max-lg:px-6 max-lg:py-20 max-md:px-5 max-md:py-14', className)}>{children}</section>
export const H2 = ({ children }: Kids) => <h2 className="w-fit text-[56px] leading-[1.05] font-bold tracking-[-.01em] max-lg:text-[44px] max-md:text-[33px] max-md:text-balance">{children}</h2>
export const Lead = ({ children, className }: Kids) => <p className={cx('max-w-[640px] text-2xl leading-[1.35] font-medium text-quiet max-md:text-[19px]', className)}>{children}</p>
export const Btn = ({ children, dark, to = '#start' }: Kids & { dark?: boolean; to?: string }) => <a href={to} className={cx('inline-flex h-9 items-center gap-1 rounded-xl px-3.5 text-sm font-medium transition-[background-color,box-shadow] duration-150 ease-out', dark ? 'bg-ink text-white hover:bg-ink/90' : 'bg-white shadow-card hover:bg-[#f7f7f8]')}>{children}<ChevronRight size={14} /></a>
export const Two = ({ a, b, to, i }: { a: string; b: string; to?: string; i?: number }) => <Reveal i={i} className="mt-6 flex gap-2"><Btn dark>{a}</Btn><Btn to={to}>{b}</Btn></Reveal>
export const Tag = ({ children }: Kids) => <span className="mb-6 inline-flex h-8 items-center rounded-lg px-3 text-sm shadow-card">{children}</span>
export const firms = [['Lumen', Sun], ['Northvale', Mountain], ['Osmose', Waves], ['Kestrel', Feather], ['Tandem', Users], ['Ardent', Zap], ['Fernwood', Leaf], ['Halcyon', Moon], ['Prism & Co', Triangle], ['Cumulus', Cloud], ['Sixfold', Hexagon], ['Brickyard', Building2]] as const
