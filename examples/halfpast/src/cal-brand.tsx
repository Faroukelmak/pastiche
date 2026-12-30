export const NAME = 'Halfpast'
/** Synthetic mark: a dial whose filled half shows half past. */
export const Mark = ({ size = 24, light }: { size?: number; light?: boolean }) => { const a = light ? '#fff' : '#242424', b = light ? '#1f3b36' : '#fff'; return <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden className="shrink-0"><rect width="48" height="48" rx="13" fill={a} /><circle cx="24" cy="24" r="13.5" fill="none" stroke={b} strokeWidth="4" /><path d="M24 10.5a13.5 13.5 0 0 1 0 27z" fill={b} /></svg> }
