import { useEffect, useRef } from 'react'

type P = { x: number; y: number }

export function AmbientOrbs(): JSX.Element {
  const target = useRef<P>({ x: 0.5, y: 0.5 })
  const current = useRef<P>({ x: 0.5, y: 0.5 })
  const orb1 = useRef<HTMLDivElement>(null)
  const orb2 = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      target.current = {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight
      }
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    let raf = 0
    const tick = () => {
      const t = target.current
      const c = current.current
      c.x += (t.x - c.x) * 0.06
      c.y += (t.y - c.y) * 0.06
      if (orb1.current) {
        orb1.current.style.left = `${c.x * 36 + 8}%`
        orb1.current.style.top = `${c.y * 28 + 6}%`
      }
      if (orb2.current) {
        orb2.current.style.right = `${(1 - c.x) * 32 + 6}%`
        orb2.current.style.bottom = `${(1 - c.y) * 26 + 8}%`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      <div
        ref={orb1}
        className="absolute h-[min(500px,80vw)] w-[min(500px,80vw)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-100 blur-[120px]"
        style={{
          left: '50%',
          top: '40%',
          background: 'radial-gradient(circle, rgba(124,110,247,0.09) 0%, transparent 70%)'
        }}
      />
      <div
        ref={orb2}
        className="absolute h-[min(480px,75vw)] w-[min(480px,75vw)] translate-x-1/2 translate-y-1/2 rounded-full opacity-100 blur-[110px]"
        style={{
          right: '45%',
          bottom: '35%',
          background: 'radial-gradient(circle, rgba(34,211,238,0.07) 0%, transparent 70%)'
        }}
      />
    </div>
  )
}
