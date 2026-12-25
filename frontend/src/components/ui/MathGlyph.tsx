/** Operators that the display font lacks, drawn to match its weight. */
const PATHS: Record<string, string> = {
  '∫': 'M17 5.4C15.6 2.6 12.4 3.4 12 7l-1 10c-.4 3.6-3.6 4.4-5 1.6',
  '√': 'M3 13.5 6 12l4 7.5L14 4.5h7',
  '∑': 'M18 7V4.5H6l7 7.5-7 7.5h12V17',
}

export function MathGlyph({ s, className = 'size-[1.2em]' }: { s: string; className?: string }) {
  const d = PATHS[s]
  if (!d) return s
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}
