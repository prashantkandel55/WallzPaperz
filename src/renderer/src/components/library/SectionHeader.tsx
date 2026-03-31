import { motion } from 'framer-motion'

export function SectionHeader(props: {
  title: string
  count: number | string
  onSeeAll?: () => void
}): JSX.Element {
  return (
    <div className="mb-7 flex items-center gap-4">
      <div className="flex shrink-0 items-center gap-3">
        <div className="h-4 w-0.5 rounded-full bg-gradient-to-b from-lux-accent via-lux-pink to-transparent" />
        <h2 className="whitespace-nowrap font-sans text-[13px] font-semibold uppercase tracking-[0.1em] text-white/50">
          {props.title}
        </h2>
        <span className="rounded-lg border border-lux-accent/30 bg-lux-accent/15 px-2 py-0.5 font-mono text-xs font-medium text-lux-accent-mid">
          {props.count}
        </span>
      </div>
      <div className="h-px min-w-[48px] flex-1 bg-gradient-to-r from-lux-accent/20 via-white/[0.06] to-transparent" />
      {props.onSeeAll && (
        <motion.button
          type="button"
          whileHover={{ x: 2 }}
          onClick={props.onSeeAll}
          className="no-drag shrink-0 font-sans text-[13px] font-medium text-lux-accent-mid transition hover:text-lux-accent-light hover:underline"
        >
          See all →
        </motion.button>
      )}
    </div>
  )
}
