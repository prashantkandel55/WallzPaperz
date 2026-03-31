import { useCallback, useEffect, useState } from 'react'

export type PerfMini = {
  cpu: number
  ram: number
  gpu: number | null
  vramGb: number | null
}

function parseSnapshot(raw: unknown): PerfMini {
  const o = raw as Record<string, unknown> | null
  if (!o || typeof o !== 'object') return { cpu: 0, ram: 0, gpu: null, vramGb: null }
  const load = o.load as Record<string, unknown> | undefined
  const mem = o.mem as Record<string, unknown> | undefined
  let cpu = 0
  if (load && typeof load.currentLoad === 'number') cpu = Math.round(load.currentLoad)
  else if (load && Array.isArray(load.cpus)) {
    const cpus = load.cpus as { load?: number }[]
    const avg = cpus.reduce((s, c) => s + (c.load ?? 0), 0) / Math.max(1, cpus.length)
    cpu = Math.round(avg)
  }
  let ram = 0
  if (mem && typeof mem.total === 'number' && typeof mem.active === 'number' && mem.total > 0) {
    ram = Math.round((mem.active / mem.total) * 100)
  }
  let gpu: number | null = null
  let vramGb: number | null = null
  const gfx = o.graphics as { controllers?: { vram?: number; utilizationGpu?: number }[] } | null
  if (gfx?.controllers?.length) {
    const c = gfx.controllers[0]
    if (typeof c.utilizationGpu === 'number') gpu = Math.round(c.utilizationGpu)
    if (typeof c.vram === 'number' && c.vram > 0) vramGb = Math.round((c.vram / 1024) * 10) / 10
  }
  return { cpu: Math.min(100, Math.max(0, cpu)), ram: Math.min(100, Math.max(0, ram)), gpu, vramGb }
}

export function usePerformanceStats(intervalMs = 2000): PerfMini {
  const [mini, setMini] = useState<PerfMini>({ cpu: 0, ram: 0, gpu: null, vramGb: null })

  const tick = useCallback(async () => {
    try {
      const snap = await window.wallz.perfSnapshot()
      setMini(parseSnapshot(snap))
    } catch {
      /* ignore */
    }
  }, [])

  useEffect(() => {
    void tick()
    const id = window.setInterval(() => void tick(), intervalMs)
    return () => window.clearInterval(id)
  }, [tick, intervalMs])

  return mini
}
