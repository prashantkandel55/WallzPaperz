import { memo, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import type { WallpaperRecord } from '../../../../shared/wallpaper'
import { resolveCanvasPreview } from '../../wallpapers/canvasPreviews'
import { useAnimatedCanvas } from '../../hooks/useAnimatedCanvas'
import { cardAmbientRgb, typeLabel, typePillClass } from './filterUtils'

export const WallpaperCard = memo(function WallpaperCard(props: {
  item: WallpaperRecord
  index: number
  layout: 'default' | 'featured' | 'tall'
  onOpen: (w: WallpaperRecord) => void
  onApply: (id: string) => void
  onPreview: (id: string) => void
  onRemove: (id: string) => void
  onContextMenu?: (clientX: number, clientY: number) => void
}): JSX.Element {
  const reduce = useReducedMotion()
  const draw = useMemo(() => resolveCanvasPreview(props.item.sourcePath), [props.item.sourcePath])
  const canvasRef = useAnimatedCanvas(draw, { maxFps: 30 })
  const isBuiltin = props.item.tags.includes('builtin')
  const label = typeLabel(props.item)
  const pillClass = typePillClass(label)
  const rgb = cardAmbientRgb(props.item.sourcePath)
  const [hover, setHover] = useState(false)
  const [fav, setFav] = useState(false)

  const baseShadow = `0 8px 28px rgba(${rgb.r},${rgb.g},${rgb.b},0.14)`
  const hoverShadow = `0 14px 44px rgba(${rgb.r},${rgb.g},${rgb.b},0.28), 0 0 36px rgba(${rgb.r},${rgb.g},${rgb.b},0.18)`

  const thumbClass =
    props.layout === 'featured'
      ? 'aspect-[21/9] min-h-[140px] sm:min-h-[160px]'
      : props.layout === 'tall'
        ? 'min-h-[280px] flex-1 sm:min-h-[320px]'
        : 'aspect-video'

  const tags = props.item.tags.filter((t) => t !== 'builtin')
  const showTags = tags.slice(0, 3)
  const more = tags.length - showTags.length

  return (
    <motion.article
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.22,
        delay: reduce ? 0 : Math.min(props.index * 0.04, 0.6),
        ease: [0.34, 1.56, 0.64, 1]
      }}
      role="button"
      tabIndex={0}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={() => props.onOpen(props.item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          props.onOpen(props.item)
        }
      }}
      onContextMenu={(e) => {
        e.preventDefault()
        props.onContextMenu?.(e.clientX, e.clientY)
      }}
      className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-[20px] border border-white/[0.07] bg-[rgba(12,12,22,0.82)] text-left outline-none backdrop-blur-sm transition-colors duration-lux2 focus-visible:ring-2 focus-visible:ring-lux-border-focus ${
        props.layout === 'featured' ? 'sm:col-span-2' : ''
      } ${props.layout === 'tall' ? 'min-h-[400px] sm:min-h-[440px]' : ''}`}
      style={{ boxShadow: hover ? hoverShadow : baseShadow }}
      whileHover={reduce ? undefined : { y: -4 }}
    >
      <div className={`relative w-full overflow-hidden bg-lux-bg-2 ${thumbClass}`}>
        {draw ? (
          <div className="absolute inset-0">
            <canvas ref={canvasRef} className="h-full w-full object-cover" />
          </div>
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(135deg, rgba(${rgb.r},${rgb.g},${rgb.b},0.25), rgba(12,12,22,0.9))`
            }}
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent opacity-70" />

        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {isBuiltin && (
            <span className="rounded-lg border border-white/10 bg-lux-accent/25 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-lux-accent-light backdrop-blur-md">
              Built-in
            </span>
          )}
          {props.item.title.toLowerCase().includes('matrix') && (
            <span className="rounded-lg border border-white/10 bg-red-500/25 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-red-200 backdrop-blur-md">
              🔥 Hot
            </span>
          )}
        </div>

        <motion.button
          type="button"
          whileHover={reduce ? undefined : { rotate: 30 }}
          onClick={(e) => {
            e.stopPropagation()
            props.onOpen(props.item)
          }}
          className="no-drag absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-black/40 text-xs text-white/80 backdrop-blur-md transition hover:border-white/25"
          aria-label="Card menu"
        >
          ⚙
        </motion.button>

        <div className="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100">
          <div className="flex gap-2 p-3">
            <motion.button
              type="button"
              initial={false}
              animate={hover ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ delay: hover ? 0 : 0, duration: 0.2 }}
              onClick={(e) => {
                e.stopPropagation()
                void props.onPreview(props.item.id)
              }}
              className="no-drag pointer-events-auto flex-1 rounded-xl border border-white/15 bg-white/10 py-2.5 text-center text-xs font-semibold text-white backdrop-blur-md"
            >
              ▶ Preview
            </motion.button>
            <motion.button
              type="button"
              initial={false}
              animate={hover ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
              transition={{ delay: hover ? 0.06 : 0, duration: 0.2 }}
              onClick={(e) => {
                e.stopPropagation()
                void props.onApply(props.item.id)
              }}
              className="no-drag pointer-events-auto flex-1 rounded-xl bg-lux-accent py-2.5 text-center text-xs font-semibold text-white shadow-glow transition hover:brightness-110"
            >
              Apply ✦
            </motion.button>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-white/[0.05] px-4 pb-4 pt-3.5 transition-transform duration-lux2 group-hover:-translate-y-1">
        <div className="flex items-start justify-between gap-2">
          <p className="font-display text-sm font-bold leading-tight tracking-[-0.01em] text-lux-text">{props.item.title}</p>
          <motion.button
            type="button"
            aria-label="Favorite"
            onClick={(e) => {
              e.stopPropagation()
              setFav((v) => !v)
            }}
            whileTap={{ scale: 1.2 }}
            className={`no-drag shrink-0 text-lg transition ${fav ? 'text-red-500' : 'text-white/25 hover:text-white/50'}`}
          >
            {fav ? '♥' : '♡'}
          </motion.button>
        </div>
        <div className="flex flex-wrap gap-x-2 gap-y-1">
          {showTags.map((t) => (
            <span key={t} className="font-sans text-[11px] text-white/35 transition hover:text-lux-accent-mid">
              #{t}
            </span>
          ))}
          {more > 0 && <span className="font-sans text-[11px] text-white/25">+{more} more</span>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={`rounded-md border px-2 py-0.5 font-sans text-[11px] font-semibold uppercase tracking-[0.04em] ${pillClass}`}>
            {label}
          </span>
          <span className="font-mono text-[10px] text-white/35">60fps ★</span>
        </div>
        {!isBuiltin && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              props.onRemove(props.item.id)
            }}
            className="no-drag text-left text-[11px] font-medium text-red-400/0 transition-all duration-200 hover:text-red-400 hover:underline group-hover:text-red-400/90"
          >
            Remove from library
          </button>
        )}
      </div>
    </motion.article>
  )
})
