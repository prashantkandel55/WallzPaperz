import { useEffect, useState } from 'react'

export function useMinWidth(px: number): boolean {
  const [ok, setOk] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(`(min-width: ${px}px)`).matches : true
  )
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${px}px)`)
    const fn = () => setOk(mq.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [px])
  return ok
}
