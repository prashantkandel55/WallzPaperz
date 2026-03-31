import { useWallzStore } from '../../store/useWallzStore'

export function CreatorPage(): JSX.Element {
  const showToast = useWallzStore((s) => s.showToast)

  return (
    <div className="flex min-h-[560px] flex-col gap-4 pb-12 lg:flex-row">
      <aside className="flex w-full shrink-0 flex-row gap-2 overflow-x-auto lg:w-48 lg:flex-col">
        {(['Brush', 'Particle', 'Shader', 'Video'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => showToast(`${t} tool — Phase 3`)}
            className="no-drag rounded-xl border border-lux-border bg-lux-bg-3 px-4 py-3 text-left text-sm font-semibold text-lux-text transition hover:border-lux-border-hover"
          >
            {t}
          </button>
        ))}
      </aside>
      <div className="flex min-h-[320px] flex-1 flex-col rounded-[20px] border border-lux-border bg-gradient-to-br from-lux-bg-2 to-lux-bg-3 shadow-modal lg:min-h-[480px]">
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="max-w-md text-center">
            <p className="font-display text-lg font-bold text-lux-text">Live canvas</p>
            <p className="mt-2 text-sm text-lux-muted">
              Monaco GLSL editor, uniform sliders, and particle graph will mount here. Library shaders remain editable via
              source on disk until the studio ships.
            </p>
          </div>
        </div>
      </div>
      <aside className="w-full shrink-0 rounded-[20px] border border-lux-border bg-lux-bg-2/80 p-4 lg:w-56">
        <p className="text-[10px] font-bold uppercase tracking-wider text-lux-muted">Inspector</p>
        <p className="mt-2 text-xs text-lux-text-2">Properties for the active tool appear here.</p>
      </aside>
    </div>
  )
}
