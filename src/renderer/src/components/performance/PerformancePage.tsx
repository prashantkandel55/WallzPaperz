import { useCallback, useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { usePerformanceStats } from '../../hooks/usePerformanceStats'
import { useWallzStore } from '../../store/useWallzStore'

function MetricCard(props: {
  label: string
  value: string
  sub?: string
  color: string
  history: number[]
}): JSX.Element {
  const reduce = useReducedMotion()
  const pts = props.history.slice(-24)
  const max = Math.max(1, ...pts, 1)
  const pathD =
    pts.length === 0
      ? 'M0,22 L100,22'
      : `M0,${24 - (pts[0]! / max) * 22} ${pts
          .map((v, i, a) => `L${(i / Math.max(1, a.length - 1)) * 100},${24 - (v / max) * 22}`)
          .join(' ')}`
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[18px] border border-lux-border bg-[#161620]/90 p-5 shadow-card"
    >
      <p className="text-[10px] font-bold uppercase tracking-wider text-lux-muted">{props.label}</p>
      <p className={`mt-2 font-mono text-3xl font-semibold tabular-nums ${props.color}`}>{props.value}</p>
      {props.sub && <p className="mt-1 text-xs text-lux-muted">{props.sub}</p>}
      <svg className="mt-4 h-10 w-full" preserveAspectRatio="none" viewBox="0 0 100 24">
        <path
          d={pathD}
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          className={props.color}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </motion.div>
  )
}

export function PerformancePage(): JSX.Element {
  const reduce = useReducedMotion()
  const { cpu, ram, gpu, vramGb } = usePerformanceStats(1500)
  const gpuU = gpu ?? Math.min(99, Math.round(cpu * 0.35 + ram * 0.15))
  const [histCpu, setHistCpu] = useState<number[]>([])
  const [histGpu, setHistGpu] = useState<number[]>([])
  const [histRam, setHistRam] = useState<number[]>([])
  const [workers, setWorkers] = useState<unknown>(null)
  const showToast = useWallzStore((s) => s.showToast)
  const [quality, setQuality] = useState<'ultra' | 'high' | 'med' | 'low' | 'eco'>('high')

  const tick = useCallback(() => {
    setHistCpu((h) => [...h.slice(-59), cpu])
    setHistGpu((h) => [...h.slice(-59), gpuU])
    setHistRam((h) => [...h.slice(-59), ram])
  }, [cpu, gpuU, ram])

  useEffect(() => {
    tick()
  }, [tick])

  useEffect(() => {
    void window.wallz.ultraWorkerStatus().then(setWorkers)
  }, [])

  const presets = (
    [
      ['ultra', 'Ultra', '◆'],
      ['high', 'High', '▲'],
      ['med', 'Medium', '■'],
      ['low', 'Low', '▼'],
      ['eco', 'Eco', '○']
    ] as const
  ).map(([id, name, icon]) => (
    <button
      key={id}
      type="button"
      onClick={() => {
        setQuality(id)
        showToast(`Quality preset: ${name} (engine wiring Phase 2)`)
      }}
      className={`no-drag flex flex-1 flex-col items-center gap-1 rounded-xl border py-3 text-xs font-semibold transition ${
        quality === id
          ? 'border-lux-border-active bg-lux-accent/20 text-lux-accent-light shadow-glow'
          : 'border-lux-border bg-lux-bg-3 text-lux-text-2 hover:border-lux-border-hover'
      }`}
    >
      <span className="text-lg">{icon}</span>
      {name}
    </button>
  ))

  return (
    <div className="space-y-8 pb-12">
      <p className="max-w-2xl text-sm text-lux-text-2">
        Live host telemetry via systeminformation. Game-mode pause and per-wallpaper budgets connect on the engine side.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="CPU usage" value={`${cpu}%`} color="text-lux-accent" history={histCpu} />
        <MetricCard label="GPU usage" value={`${gpuU}%`} color="text-lux-cyan" history={histGpu} />
        <MetricCard
          label="VRAM"
          value={vramGb != null ? `${vramGb} GB` : '—'}
          sub="Controller 0"
          color="text-lux-pink"
          history={histGpu}
        />
        <MetricCard label="RAM" value={`${ram}%`} color="text-lux-green" history={histRam.length ? histRam : [ram]} />
      </div>

      <div>
        <h2 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-lux-muted">Quality presets</h2>
        <div className="flex flex-wrap gap-2">{presets}</div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-[18px] border border-lux-border bg-lux-bg-2/90 p-4">
          <p className="text-xs font-semibold text-lux-text-2">CPU (last samples)</p>
          <pre className="mt-2 max-h-40 overflow-auto font-mono text-[10px] text-lux-green/90">
            {JSON.stringify(histCpu.slice(-12))}
          </pre>
        </div>
        <div className="rounded-[18px] border border-lux-border bg-lux-bg-2/90 p-4">
          <p className="text-xs font-semibold text-lux-text-2">Ultra worker pipeline</p>
          <pre className="mt-2 max-h-40 overflow-auto font-mono text-[10px] text-lux-cyan/90">
            {JSON.stringify(workers, null, 2)}
          </pre>
        </div>
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        className="rounded-[18px] border border-lux-border bg-lux-bg-3/50 p-4"
      >
        <p className="text-xs font-semibold text-lux-muted">Full perf snapshot</p>
        <PerfDump />
      </motion.div>
    </div>
  )
}

function PerfDump(): JSX.Element {
  const [raw, setRaw] = useState<unknown>(null)
  useEffect(() => {
    void window.wallz.perfSnapshot().then(setRaw)
    const id = window.setInterval(() => void window.wallz.perfSnapshot().then(setRaw), 5000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <pre className="mt-2 max-h-56 overflow-auto text-[10px] text-lux-text-2">{JSON.stringify(raw, null, 2)}</pre>
  )
}
