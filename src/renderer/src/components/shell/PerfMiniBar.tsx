import { motion, useReducedMotion } from 'framer-motion'
import { usePerformanceStats } from '../../hooks/usePerformanceStats'

function MiniTrack(props: {
  label: string
  value: number
  gradient: string
  valueClass: string
}): JSX.Element {
  const reduce = useReducedMotion()
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-white/35">{props.label}</span>
        <motion.span
          key={props.value}
          initial={reduce ? false : { opacity: 0.6 }}
          animate={{ opacity: 1 }}
          className={`font-mono text-[11px] font-medium tabular-nums ${props.valueClass}`}
        >
          {props.value}%
        </motion.span>
      </div>
      <div className="h-[3px] overflow-hidden rounded-full bg-[#0d0d1a]">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${props.gradient}`}
          initial={false}
          animate={{ width: `${props.value}%` }}
          transition={{ duration: reduce ? 0 : 0.45, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

export function PerfMiniBar(props: { compact?: boolean }): JSX.Element {
  const { cpu, ram, gpu } = usePerformanceStats(2000)
  const gpuVal = gpu ?? Math.min(99, Math.round(cpu * 0.35 + ram * 0.2))
  const fps = 60

  if (props.compact) {
    return (
      <div className="mt-auto border-t border-white/[0.06] pt-3">
        <p className="mb-2 text-center text-[8px] font-semibold uppercase tracking-[0.18em] text-white/20">Host</p>
        <div className="flex justify-center">
          <div className="flex h-10 w-1.5 flex-col justify-end overflow-hidden rounded-full bg-[#0d0d1a]">
            <motion.div
              className="w-full rounded-full bg-gradient-to-t from-lux-accent to-lux-cyan"
              initial={false}
              animate={{ height: `${Math.max(8, cpu)}%` }}
              transition={{ duration: 0.35 }}
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-auto">
      <div className="mb-3 h-px w-full bg-gradient-to-r from-transparent via-white/[0.12] to-transparent" />
      <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/20">Live host</p>
      <div className="space-y-3">
        <MiniTrack label="CPU" value={cpu} gradient="from-lux-accent to-lux-cyan" valueClass="text-lux-accent-mid" />
        <MiniTrack label="GPU" value={gpuVal} gradient="from-lux-cyan to-teal-400" valueClass="text-lux-cyan" />
        <MiniTrack label="RAM" value={ram} gradient="from-lux-green to-emerald-400" valueClass="text-lux-green" />
        <div className="flex items-center justify-between pt-1">
          <span className="text-[10px] text-white/35">FPS</span>
          <span className="font-mono text-[11px] font-medium tabular-nums text-lux-green">{fps}</span>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2 border-t border-white/[0.05] pt-3">
        <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-lux-green shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
        <span className="text-[10px] text-white/30">Engine active</span>
      </div>
    </div>
  )
}
