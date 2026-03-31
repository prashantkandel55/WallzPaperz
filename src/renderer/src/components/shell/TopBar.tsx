import type { NavId } from '../../../../shared/wallpaper'
import { motion } from 'framer-motion'
import { useWallzStore } from '../../store/useWallzStore'

const titles: Record<NavId, { eyebrow: string; title: string }> = {
  library: { eyebrow: 'Collection', title: 'Library' },
  explore: { eyebrow: 'Discover', title: 'Explore' },
  widgets: { eyebrow: 'Overlays', title: 'Widgets' },
  creator: { eyebrow: 'Studio', title: 'Creator' },
  performance: { eyebrow: 'Diagnostics', title: 'Performance' },
  settings: { eyebrow: 'System', title: 'Settings' }
}

export function TopBar(props: { nav: NavId; onMenuClick?: () => void }): JSX.Element {
  const displays = useWallzStore((s) => s.displays)
  const selectedDisplayId = useWallzStore((s) => s.selectedDisplayId)
  const setSelectedDisplayId = useWallzStore((s) => s.setSelectedDisplayId)
  const showToast = useWallzStore((s) => s.showToast)
  const meta = titles[props.nav]
  return (
    <div className="topbar-edge flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/[0.04] bg-[rgba(6,6,14,0.8)] px-3 backdrop-blur-[32px] min-[700px]:gap-4 min-[700px]:px-5">
      <div className="flex min-w-0 items-center gap-3">
        {props.onMenuClick && (
          <button
            type="button"
            aria-label="Open menu"
            onClick={props.onMenuClick}
            className="no-drag rounded-xl border border-white/10 p-2 text-lux-text lg:hidden"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}
        <div className="relative min-w-0 pl-3">
          <div className="absolute left-0 top-1 h-8 w-[3px] rounded-full bg-gradient-to-b from-lux-accent to-lux-pink" />
          <motion.p
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[9px] font-semibold uppercase tracking-[0.22em] text-white/[0.25]"
          >
            {meta.eyebrow}
          </motion.p>
          <h1 className="font-display text-[26px] font-extrabold tracking-[-0.03em] text-lux-text">{meta.title}</h1>
        </div>
      </div>

      <div className="hidden min-h-0 flex-1 justify-center min-[700px]:flex">
        <div className="relative max-w-full">
          <div className="pointer-events-none absolute left-4 top-1/2 flex -translate-y-1/2 items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lux-green/40 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-lux-green shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
            </span>
          </div>
          <select
            value={selectedDisplayId ?? ''}
            onChange={(e) => setSelectedDisplayId(Number(e.target.value))}
            className="no-drag h-11 max-w-[min(100vw-12rem,320px)] min-w-[200px] cursor-pointer appearance-none rounded-full border border-white/10 bg-white/[0.04] py-2 pl-10 pr-10 text-sm font-medium text-lux-text outline-none transition hover:border-lux-border-focus hover:shadow-glow-sm focus:border-lux-border-focus focus:shadow-[0_0_0_3px_rgba(124,110,247,0.12)]"
          >
            {displays.map((d, i) => (
              <option key={d.id} value={d.id}>
                Display {i + 1} — {d.bounds.width}×{d.bounds.height}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-white/35">▾</span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 min-[700px]:gap-2.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() =>
            void window.wallz.dialogPickWallpapers().then((paths) => {
              if (!paths.length) return
              void window.wallz.libraryImportPaths(paths).then((r) => {
                void useWallzStore.getState().refreshLibrary()
                showToast(`Imported ${r.added.length} file(s)`)
              })
            })
          }
          className="no-drag hidden h-10 items-center gap-2 rounded-full border border-white/10 bg-transparent px-4 text-xs font-semibold text-lux-text transition hover:border-white/20 hover:bg-white/[0.04] sm:inline-flex"
        >
          <svg className="h-4 w-4 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5-5m0 0l5 5m-5-5v12" />
          </svg>
          Import
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() => showToast('Scheduler: Phase 3')}
          className="no-drag hidden h-10 items-center gap-2 rounded-full bg-lux-accent/90 px-4 text-xs font-semibold text-white shadow-glow-sm transition hover:bg-[#8b7ef8] hover:shadow-glow min-[700px]:inline-flex"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Schedule
        </motion.button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          onClick={() =>
            void window.wallz.dialogPickWallpapers().then((paths) => {
              if (!paths.length) return
              void window.wallz.libraryImportPaths(paths).then((r) => {
                void useWallzStore.getState().refreshLibrary()
                showToast(`Imported ${r.added.length} file(s)`)
              })
            })
          }
          className="no-drag inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 sm:hidden"
          aria-label="Import"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5-5m0 0l5 5m-5-5v12" />
          </svg>
        </motion.button>
      </div>
    </div>
  )
}
