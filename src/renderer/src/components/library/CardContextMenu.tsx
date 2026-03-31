import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import type { DisplayInfo, WallpaperRecord } from '../../../../shared/wallpaper'

export function CardContextMenu(props: {
  open: boolean
  x: number
  y: number
  item: WallpaperRecord | null
  displays: DisplayInfo[]
  onClose: () => void
  applyToDisplay: (wallpaperId: string, displayId: number) => void
  onPreview: (id: string) => void
  onRemove: (id: string) => void
  onOpenModal: (w: WallpaperRecord) => void
}): JSX.Element | null {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!props.open) return
    const down = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) props.onClose()
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') props.onClose()
    }
    window.addEventListener('mousedown', down)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('mousedown', down)
      window.removeEventListener('keydown', key)
    }
  }, [props.open, props.onClose])

  if (typeof document === 'undefined' || !props.item) return null

  const w = props.item
  const menu = (
    <AnimatePresence>
      {props.open && (
        <motion.div
          ref={ref}
          role="menu"
          initial={{ opacity: 0, scale: 0.96, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.15 }}
          className="no-drag fixed z-[300] min-w-[220px] overflow-hidden rounded-xl border border-white/10 bg-[rgba(12,12,22,0.94)] py-1 shadow-modal backdrop-blur-xl"
          style={{ left: props.x, top: props.y }}
        >
          {props.displays.map((d, i) => (
            <button
              key={d.id}
              type="button"
              role="menuitem"
              className="block w-full px-3 py-2 text-left text-xs text-lux-text hover:bg-white/5"
              onClick={() => {
                props.applyToDisplay(w.id, d.id)
                props.onClose()
              }}
            >
              Apply to Display {i + 1} — {d.bounds.width}×{d.bounds.height}
            </button>
          ))}
          <button
            type="button"
            role="menuitem"
            className="block w-full px-3 py-2 text-left text-xs text-lux-text hover:bg-white/5"
            onClick={() => {
              void props.onPreview(w.id)
              props.onClose()
            }}
          >
            Preview fullscreen
          </button>
          <button
            type="button"
            role="menuitem"
            className="block w-full px-3 py-2 text-left text-xs text-lux-muted hover:bg-white/5"
            onClick={props.onClose}
          >
            Add to collection ▶
          </button>
          <div className="my-1 h-px bg-white/[0.06]" />
          <button
            type="button"
            role="menuitem"
            className="block w-full px-3 py-2 text-left text-xs text-lux-text hover:bg-white/5"
            onClick={() => {
              props.onOpenModal(w)
              props.onClose()
            }}
          >
            Edit metadata
          </button>
          {!w.tags.includes('builtin') && (
            <>
              <div className="my-1 h-px bg-white/[0.06]" />
              <button
                type="button"
                role="menuitem"
                className="block w-full px-3 py-2 text-left text-xs text-red-400 hover:bg-red-500/10"
                onClick={() => {
                  props.onRemove(w.id)
                  props.onClose()
                }}
              >
                Remove from library
              </button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )

  return createPortal(menu, document.body)
}
