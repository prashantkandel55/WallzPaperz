import { useCallback, useEffect, useRef, useState } from 'react'
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import { useWallzStore } from '../../store/useWallzStore'
import { LIBRARY_FILTER_CHIPS } from './filterUtils'

function FilterChip(props: {
  id: string
  label: string
  active: boolean
  onClick: () => void
}): JSX.Element {
  const reduce = useReducedMotion()
  const isAll = props.id === 'all' && props.active
  return (
    <motion.button
      type="button"
      layout
      whileHover={reduce ? undefined : { scale: 1.02 }}
      whileTap={reduce ? undefined : { scale: 0.98 }}
      onClick={props.onClick}
      className={`no-drag relative h-[34px] shrink-0 rounded-[10px] border px-3 font-sans text-[13px] font-medium transition-shadow duration-lux2 ${
        isAll
          ? 'border-transparent bg-gradient-to-r from-lux-accent to-lux-pink text-white shadow-glow-sm'
          : props.active
            ? 'border-lux-border-focus bg-lux-accent/20 text-lux-accent-light shadow-[0_0_12px_rgba(124,110,247,0.2)]'
            : 'border-white/[0.08] bg-white/[0.04] text-white/[0.45] hover:border-white/[0.16] hover:bg-white/[0.08] hover:text-white/[0.8]'
      }`}
    >
      {props.active && !isAll && <span className="mr-1 inline-block h-1 w-1 rounded-full bg-lux-accent-light" />}
      {props.label}
    </motion.button>
  )
}

export function FilterBar(): JSX.Element {
  const filterKind = useWallzStore((s) => s.filterKind)
  const setFilterKind = useWallzStore((s) => s.setFilterKind)
  const search = useWallzStore((s) => s.search)
  const setSearch = useWallzStore((s) => s.setSearch)
  const gridLayout = useWallzStore((s) => s.gridLayout)
  const setGridLayout = useWallzStore((s) => s.setGridLayout)
  const inputRef = useRef<HTMLInputElement>(null)
  const [focused, setFocused] = useState(false)

  const onKey = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      inputRef.current?.focus()
    }
  }, [])

  useEffect(() => {
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onKey])

  return (
    <div className="mb-7 flex flex-col gap-5 xl:flex-row xl:flex-wrap xl:items-center xl:justify-between">
      <div className="search-wrap relative w-full max-w-[340px] shrink-0">
        <span className="search-icon-anim pointer-events-none absolute left-3.5 top-1/2 inline-flex -translate-y-1/2 text-white/40">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
            <path strokeLinecap="round" d="M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z" />
          </svg>
        </span>
        <input
          ref={inputRef}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Search by name, tag, type…"
          className="no-drag h-[42px] w-full rounded-xl border border-white/[0.08] bg-white/[0.04] py-2 pl-11 pr-16 text-sm text-lux-text outline-none transition placeholder:italic placeholder:text-white/20 focus:border-lux-border-focus focus:shadow-[0_0_0_3px_rgba(124,110,247,0.12)]"
        />
        {!search && !focused && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-white/25">
            ⌘K
          </span>
        )}
      </div>

      <LayoutGroup>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 xl:justify-center">
          {LIBRARY_FILTER_CHIPS.map((c) => (
            <FilterChip key={c.id} id={c.id} label={c.label} active={filterKind === c.id} onClick={() => setFilterKind(c.id)} />
          ))}
        </div>
      </LayoutGroup>

      <div className="flex items-center gap-2">
        <div className="flex rounded-full border border-white/[0.1] bg-white/[0.03] p-0.5">
          <button
            type="button"
            onClick={() => setGridLayout('grid')}
            className={`no-drag rounded-full p-2 transition ${
              gridLayout === 'grid' ? 'bg-lux-accent/90 text-white shadow-glow-sm' : 'text-white/40 hover:text-white/70'
            }`}
            aria-label="Grid layout"
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M4 5h7v7H4V5zm9 0h7v7h-7V5zM4 14h7v7H4v-7zm9 0h7v7h-7v-7z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setGridLayout('list')}
            className={`no-drag rounded-full p-2 transition ${
              gridLayout === 'list' ? 'bg-lux-accent/90 text-white shadow-glow-sm' : 'text-white/40 hover:text-white/70'
            }`}
            aria-label="List layout"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h10" />
            </svg>
          </button>
        </div>
        <button
          type="button"
          onClick={() => useWallzStore.getState().showToast('Sort: name · recent (Phase 2)')}
          className="no-drag h-[34px] rounded-full border border-white/[0.1] bg-white/[0.04] px-4 text-xs font-semibold text-white/60 transition hover:border-white/20 hover:text-white/90"
        >
          Sort ▾
        </button>
      </div>
    </div>
  )
}
