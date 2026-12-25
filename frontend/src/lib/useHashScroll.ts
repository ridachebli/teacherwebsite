import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Scrolls to the #anchor once a lazily loaded page has rendered. */
export function useHashScroll() {
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' as ScrollBehavior })
  }, [hash])
}
