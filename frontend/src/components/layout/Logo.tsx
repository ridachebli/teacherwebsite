import { Link } from 'react-router-dom'
import { useBrand } from '../../lib/useSeo'
import { MathGlyph } from '../ui/MathGlyph'

export function Logo() {
  const brand = useBrand()
  return (
    <Link to="/" className="flex items-center gap-2.5 font-display text-lg font-medium whitespace-nowrap">
      <span className="grid size-9 place-items-center rounded-lg bg-board text-[#dcb768]" aria-hidden="true">
        <MathGlyph s="∫" className="size-5" />
      </span>
      {brand}
    </Link>
  )
}
