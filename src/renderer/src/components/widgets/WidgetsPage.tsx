import { useWallzStore } from '../../store/useWallzStore'

const catalog = [
  { id: 'clock', name: 'Clock', desc: 'Minimal analog / digital', on: false },
  { id: 'weather', name: 'Weather', desc: 'Current conditions', on: false },
  { id: 'now', name: 'Now playing', desc: 'Media line + art', on: false }
]

export function WidgetsPage(): JSX.Element {
  const nowPlaying = useWallzStore((s) => s.nowPlaying)
  const showToast = useWallzStore((s) => s.showToast)

  return (
    <div className="space-y-8 pb-12">
      <p className="max-w-2xl text-sm text-lux-text-2">
        Widgets render above the wallpaper layer. This preview simulates placement; the widget bridge ships in a later
        phase.
      </p>

      <div className="relative mx-auto max-w-4xl overflow-hidden rounded-[20px] border border-lux-border bg-lux-bg-2 shadow-modal">
        <div
          className="aspect-video w-full bg-cover bg-center opacity-40"
          style={{
            backgroundImage: nowPlaying
              ? 'linear-gradient(135deg, rgba(124,110,247,0.3), rgba(15,15,24,0.95))'
              : undefined
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-lux-bg via-transparent to-transparent" />
        <div className="absolute right-4 top-4 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white backdrop-blur-md">
          {nowPlaying?.title ?? 'Desktop preview'}
        </div>
        <button
          type="button"
          onClick={() => showToast('Widget picker: Phase 3')}
          className="no-drag absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-lux-border-active bg-lux-accent/90 px-4 py-2 text-sm font-semibold text-white shadow-glow"
        >
          + Add widget
        </button>
      </div>

      <div>
        <h2 className="mb-4 font-display text-lg font-bold text-lux-text">Catalog</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {catalog.map((w) => (
            <div
              key={w.id}
              className="flex flex-col rounded-[18px] border border-lux-border bg-[#161620]/80 p-4 shadow-card"
            >
              <div className="mb-3 h-24 rounded-xl bg-lux-bg-3" />
              <p className="font-display font-bold text-lux-text">{w.name}</p>
              <p className="mt-1 text-xs text-lux-muted">{w.desc}</p>
              <label className="mt-4 flex cursor-pointer items-center justify-between text-xs text-lux-text-2">
                Enable
                <input type="checkbox" className="h-4 w-4 accent-lux-accent" readOnly />
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
