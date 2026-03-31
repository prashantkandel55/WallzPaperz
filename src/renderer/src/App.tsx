import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { TitleBar } from './components/shell/TitleBar'
import { Sidebar } from './components/shell/Sidebar'
import { TopBar } from './components/shell/TopBar'
import { AmbientOrbs } from './components/shell/AmbientOrbs'
import { LibraryPage } from './components/library/LibraryPage'
import { ExplorePage } from './components/explore/ExplorePage'
import { WidgetsPage } from './components/widgets/WidgetsPage'
import { PerformancePage } from './components/performance/PerformancePage'
import { SettingsPage } from './components/settings/SettingsPage'
import { CreatorPage } from './components/creator/CreatorPage'
import { WallpaperModal } from './components/library/WallpaperModal'
import { useWallzStore } from './store/useWallzStore'
import { useMinWidth } from './hooks/useMinWidth'
import type { NavId } from '../../shared/wallpaper'

function PreviewControls(): JSX.Element | null {
  const [state, setState] = useState({
    open: false,
    sizeLabel: 'Large',
    atMin: false,
    atMax: false
  })

  useEffect(() => {
    const unsub = window.wallz.onPreviewState((s) => {
      setState({
        open: s.open,
        sizeLabel: s.sizeLabel,
        atMin: s.atMin,
        atMax: s.atMax
      })
    })
    return unsub
  }, [])

  if (!state.open) return null

  return (
    <motion.div
      role="toolbar"
      aria-label="Preview controls"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed left-1/2 top-12 z-[60] flex -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[rgba(8,8,16,0.92)] px-3 py-2 shadow-modal backdrop-blur-xl"
    >
      <span className="hidden text-xs text-white/35 sm:inline">Floating preview</span>
      <span className="rounded-lg bg-white/[0.06] px-2 py-1 font-display text-xs font-medium text-lux-text">{state.sizeLabel}</span>
      <button
        type="button"
        disabled={state.atMin}
        onClick={() => void window.wallz.wallpaperPreviewSmaller()}
        className="no-drag cursor-pointer rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-lux-text transition hover:border-white/20 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Smaller
      </button>
      <button
        type="button"
        disabled={state.atMax}
        onClick={() => void window.wallz.wallpaperPreviewLarger()}
        className="no-drag cursor-pointer rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-lux-text transition hover:border-white/20 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Larger
      </button>
      <button
        type="button"
        onClick={() => void window.wallz.wallpaperClosePreview()}
        className="no-drag cursor-pointer rounded-lg bg-lux-accent px-3 py-1.5 text-xs font-semibold text-white shadow-glow-sm transition hover:brightness-110"
      >
        Close preview
      </button>
    </motion.div>
  )
}

function Toast(): JSX.Element | null {
  const toast = useWallzStore((s) => s.toast)
  const reduce = useReducedMotion()
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          role="status"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          className="pointer-events-none fixed bottom-6 left-1/2 z-[210] -translate-x-1/2 rounded-full border border-white/10 bg-[rgba(8,8,16,0.95)] px-4 py-2 text-sm text-lux-text shadow-modal backdrop-blur-xl"
        >
          {toast}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function MainPanel(props: { nav: NavId }): JSX.Element {
  const reduce = useReducedMotion()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={props.nav}
        initial={reduce ? false : { opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={reduce ? undefined : { opacity: 0, x: -20 }}
        transition={{ duration: reduce ? 0 : 0.2, ease: 'easeOut' }}
        className="min-h-0 flex-1"
      >
        {props.nav === 'library' && <LibraryPage />}
        {props.nav === 'explore' && <ExplorePage />}
        {props.nav === 'widgets' && <WidgetsPage />}
        {props.nav === 'creator' && <CreatorPage />}
        {props.nav === 'performance' && <PerformancePage />}
        {props.nav === 'settings' && <SettingsPage />}
      </motion.div>
    </AnimatePresence>
  )
}

export default function App(): JSX.Element {
  const nav = useWallzStore((s) => s.nav)
  const setNav = useWallzStore((s) => s.setNav)
  const refreshDisplays = useWallzStore((s) => s.refreshDisplays)
  const refreshLibrary = useWallzStore((s) => s.refreshLibrary)
  const wide1024 = useMinWidth(1024)
  const wide1200 = useMinWidth(1200)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const reduce = useReducedMotion()

  useEffect(() => {
    void refreshDisplays()
    void refreshLibrary()
  }, [refreshDisplays, refreshLibrary])

  useEffect(() => {
    const unsub = window.wallz.onProtocolUrl((url) => {
      useWallzStore.getState().showToast(`Deep link: ${url}`)
    })
    return unsub
  }, [])

  useEffect(() => {
    if (wide1024) setDrawerOpen(false)
  }, [wide1024])

  const closeDrawer = () => setDrawerOpen(false)
  const sidebarVariant = wide1200 ? 'full' : 'rail'

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-lux-base text-lux-text">
      <div className="noise-overlay" aria-hidden />
      <AmbientOrbs />
      <motion.div
        initial={reduce ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : 0.3 }}
        className="relative z-30"
      >
        <TitleBar />
      </motion.div>
      <div className="relative z-20 flex min-h-0 flex-1">
        {!wide1024 && drawerOpen && (
          <button
            type="button"
            aria-label="Close menu"
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm"
            onClick={closeDrawer}
          />
        )}
        <motion.div
          initial={reduce ? false : { opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.1 }}
          className="relative z-40"
        >
          <Sidebar
            active={nav}
            variant={wide1024 ? sidebarVariant : 'full'}
            onSelect={(id) => {
              setNav(id)
              closeDrawer()
            }}
            className={`transition-transform duration-300 ease-out ${
              wide1024 ? '' : `fixed bottom-0 left-0 top-[38px] ${drawerOpen ? 'translate-x-0' : '-translate-x-full'}`
            }`}
          />
        </motion.div>
        <main className="relative z-10 flex min-h-0 min-w-0 flex-1 flex-col">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.35, delay: reduce ? 0 : 0.15 }}
          >
            <TopBar nav={nav} onMenuClick={wide1024 ? undefined : () => setDrawerOpen(true)} />
          </motion.div>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.25 }}
            className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-6"
          >
            <MainPanel nav={nav} />
          </motion.div>
        </main>
      </div>
      <WallpaperModal />
      <PreviewControls />
      <Toast />
    </div>
  )
}
