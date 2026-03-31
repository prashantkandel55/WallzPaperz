import { useCallback, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useWallzStore } from '../../store/useWallzStore'

const formats = ['MP4 · MKV · WEBM', 'GIF · APNG', 'HTML · GLSL', '.WALLZ']

export function DropZone(): JSX.Element {
  const reduce = useReducedMotion()
  const [over, setOver] = useState(false)
  const [drag, setDrag] = useState(false)
  const refreshLibrary = useWallzStore((s) => s.refreshLibrary)
  const showToast = useWallzStore((s) => s.showToast)

  const onFiles = useCallback(
    async (list: FileList | File[]) => {
      const paths: string[] = []
      for (const f of Array.from(list)) {
        const p = (f as File & { path?: string }).path
        if (p) paths.push(p)
      }
      if (!paths.length) {
        showToast('Drop files from Explorer — Electron exposes file paths on drop.')
        return
      }
      const r = await window.wallz.libraryImportPaths(paths)
      await refreshLibrary()
      if (r.added.length) showToast(`Imported ${r.added.length} wallpaper(s).`)
      if (r.skippedDuplicate.length) showToast(`Skipped ${r.skippedDuplicate.length} duplicate(s).`)
    },
    [refreshLibrary, showToast]
  )

  const pickFiles = async () => {
    const paths = await window.wallz.dialogPickWallpapers()
    if (!paths.length) return
    const r = await window.wallz.libraryImportPaths(paths)
    await refreshLibrary()
    if (r.added.length) showToast(`Imported ${r.added.length} wallpaper(s).`)
  }

  return (
    <div className="relative mt-7">
      <div className="relative overflow-hidden rounded-2xl p-[2px] transition-all duration-300">
        {!drag && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl" aria-hidden>
            <div className="dz-border-spin opacity-90" />
          </div>
        )}
        <motion.div
          animate={
            reduce
              ? undefined
              : {
                  scale: over || drag ? 1.02 : 1,
                  minHeight: over || drag ? 200 : 100
                }
          }
          transition={{ duration: 0.25, ease: [0.34, 1.56, 0.64, 1] }}
          onDragEnter={(e) => {
            e.preventDefault()
            setDrag(true)
            setOver(true)
          }}
          onDragOver={(e) => {
            e.preventDefault()
            setDrag(true)
            setOver(true)
          }}
          onDragLeave={() => {
            setDrag(false)
            setOver(false)
          }}
          onDrop={(e) => {
            e.preventDefault()
            setDrag(false)
            setOver(false)
            void onFiles(e.dataTransfer.files)
          }}
          onClick={() => void pickFiles()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              void pickFiles()
            }
          }}
          role="button"
          tabIndex={0}
          className={`relative z-10 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[14px] border border-transparent bg-[radial-gradient(ellipse_at_50%_50%,rgba(124,110,247,0.06),transparent_65%)] px-6 py-6 transition-colors sm:flex-row sm:justify-between ${
            drag
              ? 'bg-lux-accent/15'
              : over
                ? 'bg-[rgba(124,110,247,0.08)]'
                : 'bg-lux-bg-2/80 hover:bg-[rgba(124,110,247,0.05)]'
          }`}
        >
          <motion.div
            animate={reduce ? undefined : { y: over ? [0, -4, 0] : 0 }}
            transition={{ repeat: over ? Infinity : 0, duration: 1.2 }}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-lux-accent/15 text-3xl text-lux-accent-light"
          >
            ↑
          </motion.div>
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <p className="font-display text-base font-bold text-lux-text">
              {drag ? 'Release to import!' : 'Drop wallpapers or click to browse'}
            </p>
            <p className="mt-1 font-sans text-sm font-light text-white/30">
              Supports MP4, GIF, HTML, GLSL, .wallz packs — duplicates skipped
            </p>
          </div>
          <div className="flex flex-col gap-1.5 sm:items-end">
            {formats.map((f) => (
              <span
                key={f}
                className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 py-1 font-mono text-[10px] text-white/45"
              >
                {f}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
