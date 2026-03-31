import { useEffect, useRef } from 'react'
import type { CanvasPreviewDraw } from '../wallpapers/canvasPreviews'

export function useAnimatedCanvas(draw: CanvasPreviewDraw | null, options?: { maxFps?: number }): React.RefObject<HTMLCanvasElement | null> {
  const ref = useRef<HTMLCanvasElement | null>(null)
  const visibleRef = useRef(true)
  const maxFps = options?.maxFps ?? 60

  useEffect(() => {
    if (!draw) return
    const canvas = ref.current
    if (!canvas) return

    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    const ro = new ResizeObserver(() => {
      const el = canvas.parentElement
      if (!el) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const { width, height } = el.getBoundingClientRect()
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    })
    ro.observe(canvas.parentElement ?? canvas)

    const io = new IntersectionObserver(
      ([e]) => {
        visibleRef.current = e?.isIntersecting ?? true
      },
      { threshold: 0.05 }
    )
    io.observe(canvas)

    let raf = 0
    let last = performance.now()
    const frameMs = 1000 / maxFps

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visibleRef.current) {
        last = now
        return
      }
      const cap = visibleRef.current ? frameMs : 1000 / 24
      if (now - last < cap) return
      last = now
      const w = canvas.width / (window.devicePixelRatio || 1)
      const h = canvas.height / (window.devicePixelRatio || 1)
      const t = now * 0.001
      draw(ctx, w, h, t)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
    }
  }, [draw, maxFps])

  return ref
}
