import { useCallback, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useWallzStore } from '../store/useWallzStore'

export function UploadZone(): JSX.Element {
  const reduce = useReducedMotion()
  const [over, setOver] = useState(false)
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
        showToast('Drop files from your system (Electron provides file paths).')
        return
      }
      const r = await window.wallz.libraryImportPaths(paths)
      await refreshLibrary()
      if (r.added.length) showToast(`Imported ${r.added.length} wallpaper(s).`)
      if (r.skippedDuplicate.length) showToast(`Skipped ${r.skippedDuplicate.length} duplicate or invalid file(s).`)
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
    <motion.div
      animate={reduce ? undefined : { scale: over ? 1.01 : 1 }}
      transition={{ duration: 0.2 }}
      onDragEnter={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        void onFiles(e.dataTransfer.files)
      }}
      className={`glass-panel relative flex min-h-[140px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 transition-colors duration-200 ${
        over ? 'border-wallz-accent bg-wallz-accent/10' : 'border-white/15 hover:border-wallz-primary/50'
      }`}
      onClick={() => void pickFiles()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          void pickFiles()
        }
      }}
    >
      <p className="font-display text-lg font-semibold text-white">Drop wallpapers here</p>
      <p className="mt-1 max-w-md text-center text-sm text-wallz-muted">
        Video, GIF, images, or HTML. Or click to browse. Duplicates are skipped using a content fingerprint.
      </p>
    </motion.div>
  )
}
