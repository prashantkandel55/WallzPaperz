import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { resolveCanvasPreview } from '../../wallpapers/canvasPreviews'
import { useAnimatedCanvas } from '../../hooks/useAnimatedCanvas'
import { usePerformanceStats } from '../../hooks/usePerformanceStats'
import { useWallzStore } from '../../store/useWallzStore'
import { cardAmbientRgb, typeLabel } from './filterUtils'

function IconBtn(props: { label: string; onClick: () => void; children: React.ReactNode }): JSX.Element {
  return (
    <button
      type="button"
      aria-label={props.label}
      onClick={props.onClick}
      className="no-drag flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.08] text-sm text-lux-text backdrop-blur-md transition hover:border-lux-border-focus hover:bg-white/[0.12] hover:shadow-glow-sm"
    >
      {props.children}
    </button>
  )
}

export function NowPlayingBanner(): JSX.Element | null {
  const now = useWallzStore((s) => s.nowPlaying)
  const selectedDisplayId = useWallzStore((s) => s.selectedDisplayId)
  const displays = useWallzStore((s) => s.displays)
  const showToast = useWallzStore((s) => s.showToast)
  const setNowPlaying = useWallzStore((s) => s.setNowPlaying)
  const { cpu, gpu, vramGb } = usePerformanceStats(1200)
  const gpuU = gpu ?? Math.min(99, Math.round(cpu * 0.4))

  const draw = useMemo(() => (now ? resolveCanvasPreview(now.sourcePath) : null), [now])
  const miniRef = useAnimatedCanvas(draw, { maxFps: 24 })
  const rgb = now ? cardAmbientRgb(now.sourcePath) : { r: 124, g: 110, b: 247 }

  if (!now) return null

  const dispIdx = displays.findIndex((d) => d.id === selectedDisplayId) + 1 || 1
  const label = typeLabel(now)

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
      className="sticky top-0 z-20 mb-7"
    >
      <div
        className="relative overflow-hidden rounded-2xl border border-lux-accent/20 shadow-glow-sm"
        style={{
          background: `linear-gradient(135deg, rgba(124,110,247,0.12), rgba(244,114,182,0.08), rgba(34,211,238,0.05))`
        }}
      >
        <div className="np-conic-ring rounded-2xl" />
        <div className="relative flex min-h-[72px] flex-col gap-4 p-4 sm:flex-row sm:items-center">
          <div
            className="relative h-[50px] w-[88px] shrink-0 overflow-hidden rounded-[10px] border-[1.5px] bg-black"
            style={{
              borderColor: `rgba(${rgb.r},${rgb.g},${rgb.b},0.55)`,
              boxShadow: `0 0 20px rgba(${rgb.r},${rgb.g},${rgb.b},0.25)`
            }}
          >
            {draw ? <canvas ref={miniRef} className="h-full w-full object-cover" /> : <div className="h-full w-full bg-lux-bg-2" />}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="pulse-dot h-2 w-2 rounded-full bg-lux-green shadow-[0_0_10px_rgba(52,211,153,0.7)]" />
              <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-lux-green">Now playing</p>
            </div>
            <p className="mt-1 truncate font-display text-[15px] font-bold text-white">{now.title}</p>
            <div className="mt-1 flex flex-wrap gap-2">
              <span className="rounded-md border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[10px] text-white/70">{label}</span>
              <span className="rounded-md border border-lux-accent/30 bg-lux-accent/10 px-2 py-0.5 text-[10px] text-lux-accent-mid">
                Display {dispIdx}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <div className="flex items-center gap-3 font-mono text-xs">
              <span className="rounded-md bg-lux-green/15 px-2 py-1 text-lux-green">~60 FPS</span>
              <div className="hidden h-8 w-px bg-white/10 sm:block" />
              <div className="flex items-end gap-2">
                <div className="flex flex-col items-end">
                  <span className="text-[8px] uppercase text-white/30">CPU</span>
                  <span className="text-lux-cyan">{cpu}%</span>
                </div>
                <div className="flex h-8 w-12 flex-col justify-end overflow-hidden rounded bg-[#0d0d1a]">
                  <motion.div
                    className="w-full rounded-sm bg-gradient-to-t from-lux-accent to-lux-cyan"
                    initial={false}
                    animate={{ height: `${Math.max(4, cpu)}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
              <span className="text-lux-pink">{vramGb != null ? `${vramGb}G` : `${gpuU}%`}</span>
            </div>
            <div className="flex gap-1.5">
              <IconBtn label="Previous" onClick={() => showToast('Queue: Phase 3')}>
                ⏮
              </IconBtn>
              <IconBtn label="Pause" onClick={() => showToast('Playback: Phase 2')}>
                ⏸
              </IconBtn>
              <IconBtn label="Next" onClick={() => showToast('Queue: Phase 3')}>
                ⏭
              </IconBtn>
              <IconBtn label="Volume" onClick={() => showToast('Audio: Phase 2')}>
                🔊
              </IconBtn>
              <IconBtn label="Settings" onClick={() => showToast('Wallpaper settings')}>
                ⚙
              </IconBtn>
              <IconBtn
                label="Dismiss"
                onClick={() => {
                  setNowPlaying(null)
                  showToast('Banner dismissed.')
                }}
              >
                ✕
              </IconBtn>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
