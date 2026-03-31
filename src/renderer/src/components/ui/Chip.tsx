import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function Chip(
  props: { active?: boolean; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>
): JSX.Element {
  const { active, children, className = '', ...rest } = props
  return (
    <button
      type="button"
      className={`no-drag rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-lux ${
        active
          ? 'border-lux-border-active bg-lux-accent/20 text-lux-accent-light shadow-glow'
          : 'border-lux-border bg-lux-bg-3/80 text-lux-text-2 hover:border-lux-border-hover hover:text-lux-text'
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
