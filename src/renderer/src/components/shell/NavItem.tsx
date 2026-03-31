import { motion, useReducedMotion } from 'framer-motion'
import type { NavId } from '../../../../shared/wallpaper'

export function NavItem(props: {
  id: NavId
  label: string
  active: boolean
  icon: JSX.Element
  badge?: string
  badgeTone?: 'green' | 'orange' | 'purple'
  onSelect: (id: NavId) => void
  compact?: boolean
}): JSX.Element {
  const reduce = useReducedMotion()
  return (
    <motion.button
      type="button"
      whileHover={reduce ? undefined : { x: props.compact ? 0 : 1 }}
      whileTap={reduce ? undefined : { scale: 0.99 }}
      title={props.compact ? props.label : undefined}
      aria-label={props.label}
      onClick={() => props.onSelect(props.id)}
      className={`no-drag group relative flex h-10 w-full items-center rounded-[10px] border border-transparent text-left transition-all duration-lux2 ${
        props.compact ? 'justify-center px-0' : 'gap-3 px-3'
      } ${
        props.active
          ? 'bg-gradient-to-r from-lux-accent/18 to-lux-accent/[0.04] text-[#e9e3ff] shadow-nav'
          : 'text-white/55 before:pointer-events-none before:absolute before:left-0 before:top-1/2 before:h-5 before:w-0.5 before:-translate-y-1/2 before:rounded-r-md before:bg-lux-accent/50 before:opacity-0 before:transition-opacity hover:bg-white/[0.04] hover:text-white/85 hover:before:opacity-100'
      } `}
    >
      {props.active && (
        <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-lux-accent shadow-[0_0_12px_rgba(124,110,247,0.45)]" />
      )}
      <span
        className={`flex h-4 w-4 shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4 ${
          props.active ? 'text-lux-accent-mid' : 'opacity-65 group-hover:opacity-100'
        }`}
      >
        {props.icon}
      </span>
      {!props.compact && <span className="flex-1 truncate font-sans text-nav text-white/90">{props.label}</span>}
      {!props.compact && props.badge && (
        <span
          className={`shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
            props.badgeTone === 'green'
              ? 'bg-lux-green/15 text-lux-green'
              : props.badgeTone === 'purple'
                ? 'bg-lux-accent/20 text-lux-accent-mid'
                : 'bg-lux-orange/20 text-lux-orange'
          }`}
        >
          {props.badge}
        </span>
      )}
      {props.compact && props.id === 'explore' && (
        <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-lux-green shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
      )}
    </motion.button>
  )
}
