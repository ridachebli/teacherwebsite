import type { CSSProperties } from 'react'

/** Text whose words rise in one by one. */
export function Headline({ text }: { text: string }) {
  return text.split(/\s+/).map((word, i) => (
    <span key={`${word}-${i}`}>
      {i > 0 && ' '}
      <span className="word">
        <span style={{ '--n': i } as CSSProperties}>{word}</span>
      </span>
    </span>
  ))
}
