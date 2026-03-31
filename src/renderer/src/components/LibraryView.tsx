import { useMemo } from 'react'
import { UploadZone } from './UploadZone'
import { WallpaperCard } from './WallpaperCard'
import { useWallzStore } from '../store/useWallzStore'

export function LibraryView(): JSX.Element {
  const library = useWallzStore((s) => s.library)
  const filterKind = useWallzStore((s) => s.filterKind)
  const search = useWallzStore((s) => s.search)
  const selectedDisplayId = useWallzStore((s) => s.selectedDisplayId)
  const refreshLibrary = useWallzStore((s) => s.refreshLibrary)
  const showToast = useWallzStore((s) => s.showToast)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return library.filter((w) => {
      if (filterKind === 'builtin') {
        if (!w.tags.includes('builtin')) return false
      } else if (filterKind !== 'all' && w.kind !== filterKind) {
        return false
      }
      if (!q) return true
      return w.title.toLowerCase().includes(q) || w.tags.some((t) => t.toLowerCase().includes(q))
    })
  }, [library, filterKind, search])

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-white">Library</h1>
          <p className="mt-1 max-w-2xl text-sm text-wallz-muted">
            Organize imports, built-ins, and future packs. This slice focuses on ingest, dedupe, and apply to your
            primary display selection.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={filterKind}
            onChange={(e) => useWallzStore.getState().setFilterKind(e.target.value)}
            className="cursor-pointer rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-wallz-text outline-none ring-wallz-primary focus:ring-2"
          >
            <option value="all">All types</option>
            <option value="video">Video</option>
            <option value="gif">GIF</option>
            <option value="image">Image</option>
            <option value="html">HTML</option>
            <option value="shader">Shader</option>
            <option value="builtin">Built-in</option>
          </select>
          <input
            value={search}
            onChange={(e) => useWallzStore.getState().setSearch(e.target.value)}
            placeholder="Search title or tags…"
            className="min-w-[200px] rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-wallz-text outline-none ring-wallz-primary focus:ring-2"
          />
        </div>
      </header>

      <UploadZone />

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-medium text-white">Wallpapers ({filtered.length})</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <WallpaperCard
              key={item.id}
              item={item}
              onApply={async (id) => {
                if (selectedDisplayId == null) {
                  showToast('Select a display first.')
                  return
                }
                const r = await window.wallz.wallpaperApply({ wallpaperId: id, displayId: selectedDisplayId })
                if (r.ok) showToast('Wallpaper applied.')
                else showToast(`Could not apply: ${'error' in r ? r.error : 'unknown error'}`)
              }}
              onPreview={async (id) => {
                const r = await window.wallz.wallpaperPreview({ wallpaperId: id })
                if (r.ok) showToast('Floating preview opened — use the bar at the top to resize or close.')
                else showToast(`Preview failed: ${r.error}`)
              }}
              onRemove={async (id) => {
                await window.wallz.libraryDelete(id)
                await refreshLibrary()
                showToast('Removed from library.')
              }}
            />
          ))}
        </div>
        {!filtered.length && (
          <p className="mt-6 text-center text-sm text-wallz-muted">No wallpapers match your filters yet.</p>
        )}
      </section>
    </div>
  )
}
