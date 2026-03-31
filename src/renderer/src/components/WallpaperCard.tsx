import { motion, useReducedMotion } from 'framer-motion'
import type { WallpaperRecord } from '../../../shared/wallpaper'

export function WallpaperCard(props: {
  item: WallpaperRecord
  onApply: (id: string) => void
  onPreview: (id: string) => void
  onRemove: (id: string) => void
}): JSX.Element {
  const reduce = useReducedMotion()
  const tag = props.item.kind.toUpperCase()
  const isBuiltin = props.item.tags.includes('builtin')

  return (
    <motion.article
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="glass-panel group flex flex-col overflow-hidden rounded-2xl"
    >
      <div className="relative aspect-video w-full bg-gradient-to-br from-wallz-primary/30 via-wallz-bg to-wallz-accent/20">
        <div className="absolute inset-0 flex items-center justify-center p-4 text-center font-display text-sm font-medium text-white/90">
          {props.item.title}
        </div>
        <span className="absolute left-2 top-2 rounded-md bg-black/50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
          {tag}
        </span>
        {isBuiltin && (
          <span className="absolute right-2 top-2 rounded-md bg-wallz-accent/80 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
            Built-in
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="line-clamp-2 text-xs text-wallz-muted">
          {props.item.tags.length ? props.item.tags.map((t) => `#${t}`).join(' ') : 'No tags yet'}
        </p>
        <div className="mt-auto flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => props.onApply(props.item.id)}
            className="cursor-pointer rounded-lg bg-wallz-accent px-3 py-1.5 text-xs font-semibold text-white shadow-neon transition hover:brightness-110"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={() => props.onPreview(props.item.id)}
            className="cursor-pointer rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-wallz-text transition hover:bg-white/10"
          >
            Preview
          </button>
          {!isBuiltin && (
            <button
              type="button"
              onClick={() => props.onRemove(props.item.id)}
              className="cursor-pointer rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/10"
            >
              Remove
            </button>
          )}
        </div>
      </div>
    </motion.article>
  )
}
