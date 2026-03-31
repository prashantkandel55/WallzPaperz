const themes = [
  { id: 'obsidian', name: 'Obsidian', colors: ['#0a0a0f', '#7c6ef7'] },
  { id: 'cyber', name: 'Cyber', colors: ['#0f172a', '#22d3ee'] },
  { id: 'arctic', name: 'Arctic', colors: ['#e0f2fe', '#0369a1'] },
  { id: 'sunset', name: 'Sunset', colors: ['#1c0a12', '#fb923c'] },
  { id: 'forest', name: 'Forest', colors: ['#052e16', '#34d399'] },
  { id: 'deeppurple', name: 'Deep Purple', colors: ['#0f0a1a', '#a78bfa'] },
  { id: 'ocean', name: 'Ocean', colors: ['#0c1929', '#38bdf8'] },
  { id: 'oled', name: 'OLED', colors: ['#000000', '#444444'] }
] as const

export function ThemePicker(props: { active: string; onSelect: (id: string) => void }): JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {themes.map((t) => {
        const on = props.active === t.id
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => props.onSelect(t.id)}
            className={`no-drag relative flex flex-col items-center gap-2 rounded-xl border p-3 transition ${
              on ? 'border-lux-border-active bg-lux-accent/10 shadow-glow' : 'border-lux-border hover:border-lux-border-hover'
            }`}
          >
            <div className="flex gap-1">
              {t.colors.map((c) => (
                <span key={c} className="h-8 w-8 rounded-full border border-white/10 shadow-md" style={{ background: c }} />
              ))}
            </div>
            <span className="text-center text-xs font-semibold text-lux-text">{t.name}</span>
            {on && (
              <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-lux-accent text-[10px] text-white">
                ✓
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
