import { useCallback, useMemo, useState } from 'react'
import type { WallpaperRecord } from '../../../../shared/wallpaper'
import { useWallzStore } from '../../store/useWallzStore'
import { wallpaperMatchesFilterChip } from './filterUtils'
import { NowPlayingBanner } from './NowPlayingBanner'
import { FilterBar } from './FilterBar'
import { WallpaperGrid } from './WallpaperGrid'
import { DropZone } from './DropZone'
import { SectionHeader } from './SectionHeader'
import { CardContextMenu } from './CardContextMenu'

export function LibraryPage(): JSX.Element {
  const library = useWallzStore((s) => s.library)
  const displays = useWallzStore((s) => s.displays)
  const filterKind = useWallzStore((s) => s.filterKind)
  const search = useWallzStore((s) => s.search)
  const selectedDisplayId = useWallzStore((s) => s.selectedDisplayId)
  const refreshLibrary = useWallzStore((s) => s.refreshLibrary)
  const showToast = useWallzStore((s) => s.showToast)
  const openModal = useWallzStore((s) => s.openModal)
  const setNowPlaying = useWallzStore((s) => s.setNowPlaying)
  const [ctx, setCtx] = useState<{ x: number; y: number; item: WallpaperRecord } | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = library.filter((w) => wallpaperMatchesFilterChip(w, filterKind))
    if (!q) return base
    return base.filter(
      (w) => w.title.toLowerCase().includes(q) || w.tags.some((t) => t.toLowerCase().includes(q))
    )
  }, [library, filterKind, search])

  const builtinCount = useMemo(() => library.filter((w) => w.tags.includes('builtin')).length, [library])

  const onApply = async (id: string) => {
    if (selectedDisplayId == null) {
      showToast('Select a display first.')
      return
    }
    const r = await window.wallz.wallpaperApply({ wallpaperId: id, displayId: selectedDisplayId })
    if (r.ok) {
      const rec = library.find((x) => x.id === id) ?? null
      setNowPlaying(rec)
      showToast('Wallpaper applied.')
    } else showToast(`Could not apply: ${'error' in r ? r.error : 'unknown'}`)
  }

  const applyToDisplay = useCallback(
    async (wallpaperId: string, displayId: number) => {
      const r = await window.wallz.wallpaperApply({ wallpaperId, displayId })
      if (r.ok) {
        const rec = library.find((x) => x.id === wallpaperId) ?? null
        if (displayId === selectedDisplayId) setNowPlaying(rec)
        showToast('Wallpaper applied.')
      } else showToast(`Could not apply: ${'error' in r ? r.error : 'unknown'}`)
    },
    [library, selectedDisplayId, setNowPlaying, showToast]
  )

  const onPreview = async (id: string) => {
    const r = await window.wallz.wallpaperPreview({ wallpaperId: id })
    if (r.ok) showToast('Floating preview — use the top bar to resize or close.')
    else showToast(`Preview failed: ${r.error}`)
  }

  const onRemove = async (id: string) => {
    await window.wallz.libraryDelete(id)
    await refreshLibrary()
    showToast('Removed from library.')
  }

  const openCardContext = useCallback((clientX: number, clientY: number, item: WallpaperRecord) => {
    const pad = 8
    const mw = 240
    const mh = 320
    const x = Math.max(pad, Math.min(clientX, window.innerWidth - mw - pad))
    const y = Math.max(pad, Math.min(clientY, window.innerHeight - mh - pad))
    setCtx({ x, y, item })
  }, [])

  return (
    <div className="flex flex-col gap-7 pb-12">
      <NowPlayingBanner />
      <FilterBar />

      <SectionHeader
        title="Built-in Live Wallpapers"
        count={builtinCount}
        onSeeAll={() => useWallzStore.getState().setFilterKind('all')}
      />

      <WallpaperGrid
        items={filtered}
        onOpen={openModal}
        onApply={(id) => void onApply(id)}
        onPreview={(id) => void onPreview(id)}
        onRemove={(id) => void onRemove(id)}
        onContextMenu={openCardContext}
      />

      {!filtered.length && (
        <p className="py-12 text-center font-sans text-sm font-light text-white/35">No wallpapers match these filters.</p>
      )}

      <DropZone />

      <CardContextMenu
        open={ctx != null}
        x={ctx?.x ?? 0}
        y={ctx?.y ?? 0}
        item={ctx?.item ?? null}
        displays={displays}
        onClose={() => setCtx(null)}
        applyToDisplay={(wid, did) => void applyToDisplay(wid, did)}
        onPreview={(id) => void onPreview(id)}
        onRemove={(id) => void onRemove(id)}
        onOpenModal={openModal}
      />
    </div>
  )
}
