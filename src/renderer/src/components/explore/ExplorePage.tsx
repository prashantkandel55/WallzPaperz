import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'

const cats = [
  { id: 'nature', label: 'Nature', icon: '🌿' },
  { id: 'scifi', label: 'Sci-Fi', icon: '🛸' },
  { id: 'cyber', label: 'Cyber', icon: '⚡' },
  { id: 'abstract', label: 'Abstract', icon: '◆' },
  { id: 'anime', label: 'Anime', icon: '✧' },
  { id: 'cozy', label: 'Cozy', icon: '☕' },
  { id: 'horror', label: 'Horror', icon: '🌑' },
  { id: 'space', label: 'Space', icon: '🪐' }
]

export function ExplorePage(): JSX.Element {
  const reduce = useReducedMotion()
  const [cat, setCat] = useState('nature')

  return (
    <div className="space-y-10 pb-12">
      <motion.section
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[24px] border border-lux-border bg-gradient-to-br from-lux-accent/25 via-lux-bg-2 to-lux-pink/20 px-8 py-14 text-center shadow-glow"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(34,211,238,0.15),transparent_50%)]" />
        <h1 className="relative font-display text-4xl font-extrabold text-lux-text">Discover wallpapers</h1>
        <p className="relative mx-auto mt-3 max-w-xl text-sm text-lux-text-2">
          Curated packs, creators, and one-tap installs will connect here. The shell is ready for catalog IPC and signed
          bundles.
        </p>
        <div className="relative mx-auto mt-8 max-w-md">
          <input
            type="search"
            placeholder="Search the universe…"
            className="no-drag w-full rounded-2xl border border-white/15 bg-white/10 py-3 pl-4 pr-4 text-sm text-lux-text outline-none backdrop-blur-xl placeholder:text-lux-muted focus:border-lux-border-active focus:shadow-glow"
          />
        </div>
      </motion.section>

      <div>
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-lux-muted">Categories</p>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {cats.map((c) => (
            <motion.button
              key={c.id}
              type="button"
              whileHover={reduce ? undefined : { scale: 1.03 }}
              onClick={() => setCat(c.id)}
              className={`no-drag flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                cat === c.id
                  ? 'border-transparent bg-gradient-to-r from-lux-accent to-lux-pink text-white shadow-glow'
                  : 'border-lux-border bg-lux-bg-3/80 text-lux-text-2 hover:border-lux-border-hover'
              }`}
            >
              <span>{c.icon}</span>
              {c.label}
            </motion.button>
          ))}
        </div>
      </div>

      <section>
        <h2 className="mb-4 font-display text-xl font-bold text-lux-text">🔥 Trending this week</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-[18px] border border-lux-border bg-[#161620]/80 p-4 shadow-card"
            >
              <div className="aspect-video rounded-xl bg-gradient-to-br from-lux-bg-3 to-lux-accent/20" />
              <p className="mt-3 font-display text-sm font-bold text-lux-text">Placeholder pack {i}</p>
              <p className="mt-1 text-xs text-lux-muted">⬇ 12k · ★★★★☆ · by Creator</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[24px] border border-lux-border bg-lux-bg-2/80 p-8 shadow-lift">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <div className="relative mx-auto h-24 w-24 shrink-0 rounded-full bg-gradient-to-br from-lux-accent to-lux-pink p-[3px]">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-lux-bg-2 text-3xl">★</div>
          </div>
          <div className="flex-1 text-center md:text-left">
            <span className="rounded-md bg-lux-orange/20 px-2 py-0.5 text-[10px] font-bold uppercase text-lux-orange">
              Featured creator
            </span>
            <h3 className="mt-2 font-display text-2xl font-extrabold text-lux-text">Studio Nebula</h3>
            <p className="mt-1 text-sm text-lux-muted">Top shaders and particle scenes. Follow for weekly drops.</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
              <div className="h-14 w-24 rounded-lg bg-lux-bg-3" />
              <div className="h-14 w-24 rounded-lg bg-lux-bg-3" />
              <div className="h-14 w-24 rounded-lg bg-lux-bg-3" />
            </div>
          </div>
          <button
            type="button"
            className="no-drag rounded-xl bg-lux-accent px-6 py-3 font-semibold text-white shadow-glow hover:brightness-110"
          >
            Follow
          </button>
        </div>
      </section>
    </div>
  )
}
