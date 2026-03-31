import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

type Variant = 'primary' | 'ghost' | 'danger' | 'glass'

export function Button(props: {
  variant?: Variant
  children: ReactNode
  className?: string
  loading?: boolean
} & ButtonHTMLAttributes<HTMLButtonElement>): JSX.Element {
  const { variant = 'primary', children, className = '', loading, disabled, ...rest } = props
  const reduce = useReducedMotion()
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-lux no-drag cursor-pointer disabled:cursor-not-allowed disabled:opacity-40'
  const styles: Record<Variant, string> = {
    primary:
      'bg-lux-accent text-white shadow-glow hover:brightness-110 active:scale-[0.98] border border-transparent',
    ghost:
      'border border-lux-border bg-transparent text-lux-text hover:bg-white/5 hover:border-lux-border-hover',
    danger: 'border border-red-500/40 text-red-300 hover:bg-red-500/10',
    glass: 'border border-white/10 bg-white/5 text-lux-text backdrop-blur-md hover:bg-white/10 hover:border-lux-border-active'
  }
  return (
    <motion.button
      type="button"
      whileTap={reduce || disabled || loading ? undefined : { scale: 0.97 }}
      className={`${base} ${styles[variant]} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <span className="font-mono text-xs">…</span> : children}
    </motion.button>
  )
}
