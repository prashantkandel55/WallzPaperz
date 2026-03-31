import type { ReactNode } from 'react'

type Tone = 'purple' | 'green' | 'orange' | 'cyan' | 'muted'

const tones: Record<Tone, string> = {
  purple: 'bg-lux-accent/20 text-lux-accent-light border-lux-accent/30',
  green: 'bg-lux-green/15 text-lux-green border-lux-green/25',
  orange: 'bg-lux-orange/15 text-lux-orange border-lux-orange/25',
  cyan: 'bg-lux-cyan/15 text-lux-cyan border-lux-cyan/25',
  muted: 'bg-lux-bg-3 text-lux-muted border-lux-border'
}

export function Badge(props: { tone?: Tone; children: ReactNode; className?: string }): JSX.Element {
  const t = props.tone ?? 'muted'
  return (
    <span
      className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${tones[t]} ${props.className ?? ''}`}
    >
      {props.children}
    </span>
  )
}
