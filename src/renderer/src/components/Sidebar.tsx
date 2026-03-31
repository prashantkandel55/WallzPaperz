import { motion, useReducedMotion } from 'framer-motion'
import type { NavId } from '../../../shared/wallpaper'

const items: { id: NavId; label: string; hint: string }[] = [
  { id: 'library', label: 'Library', hint: 'Your wallpapers' },
  { id: 'explore', label: 'Explore', hint: 'Marketplace (coming soon)' },
  { id: 'widgets', label: 'Widgets', hint: 'Overlays' },
  { id: 'performance', label: 'Performance', hint: 'Engine stats' },
  { id: 'settings', label: 'Settings', hint: 'Preferences' }
]

export function Sidebar(props: { active: NavId; onSelect: (id: NavId) => void }): JSX.Element {
  const reduce = useReducedMotion()
  return (
    <aside className="glass-panel flex w-56 flex-col rounded-2xl p-3">
      <div className="mb-6 px-2 pt-1">
        <p className="font-display text-xl font-semibold tracking-tight text-white">WallzPaperz Ultra</p>
        <p className="text-xs text-wallz-muted">Phase 1 · desktop engine</p>
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {items.map((item) => {
          const on = item.id === props.active
          return (
            <motion.button
              key={item.id}
              type="button"
              whileHover={reduce ? undefined : { x: 2 }}
              whileTap={reduce ? undefined : { scale: 0.98 }}
              onClick={() => props.onSelect(item.id)}
              className={`cursor-pointer rounded-xl px-3 py-2.5 text-left transition-colors duration-200 ${
                on
                  ? 'bg-wallz-primary/25 text-white shadow-neon ring-1 ring-wallz-primary/40'
                  : 'text-wallz-muted hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="block font-display text-sm font-medium">{item.label}</span>
              <span className="block text-[11px] text-wallz-muted">{item.hint}</span>
            </motion.button>
          )
        })}
      </nav>
      <div className="mt-4 rounded-xl border border-white/5 bg-black/20 px-3 py-2 text-[11px] text-wallz-muted">
        wallzpaperz:// protocol · updater hook · 5 built-ins
      </div>
    </aside>
  )
}
