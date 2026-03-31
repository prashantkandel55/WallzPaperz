import { useMemo, useState } from 'react'
import { resolveCanvasPreview } from '../../wallpapers/canvasPreviews'
import { useAnimatedCanvas } from '../../hooks/useAnimatedCanvas'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Badge } from '../ui/Badge'
import { useWallzStore } from '../../store/useWallzStore'
import { typeLabel } from './filterUtils'

type Tab = 'customize' | 'schedule' | 'info'

export function WallpaperModal(): JSX.Element {
  const w = useWallzStore((s) => s.modalWallpaper)
  const closeModal = useWallzStore((s) => s.closeModal)
  const selectedDisplayId = useWallzStore((s) => s.selectedDisplayId)
  const setSelectedDisplayId = useWallzStore((s) => s.setSelectedDisplayId)
  const displays = useWallzStore((s) => s.displays)
  const showToast = useWallzStore((s) => s.showToast)
  const setNowPlaying = useWallzStore((s) => s.setNowPlaying)
  const open = Boolean(w)
  const [tab, setTab] = useState<Tab>('customize')
  const [speed, setSpeed] = useState(1)
  const [bright, setBright] = useState(100)

  const draw = useMemo(() => (w ? resolveCanvasPreview(w.sourcePath) : null), [w])
  const canvasRef = useAnimatedCanvas(draw, { maxFps: 45 })

  const apply = async () => {
    if (!w) return
    if (selectedDisplayId == null) {
      showToast('Select a display first.')
      return
    }
    const r = await window.wallz.wallpaperApply({
      wallpaperId: w.id,
      displayId: selectedDisplayId,
      playbackRate: speed
    })
    if (r.ok) {
      setNowPlaying(w)
      showToast('Wallpaper applied.')
      closeModal()
    } else showToast(`Could not apply: ${'error' in r ? r.error : 'unknown'}`)
  }

  return (
    <Modal open={open} onClose={closeModal} className="!max-w-[1100px] overflow-hidden">
      {w ? (
        <div className="flex max-h-[88vh] flex-col lg:max-h-[min(88vh,820px)] lg:flex-row">
          <div className="relative min-h-[240px] flex-[1.15] border-b border-lux-border bg-black lg:min-h-0 lg:border-b-0 lg:border-r">
            <div className="absolute inset-0 min-h-[240px] lg:min-h-full">
              {draw ? (
                <canvas ref={canvasRef} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full min-h-[240px] items-center justify-center bg-lux-bg-2 text-lux-muted lg:min-h-[400px]">
                  Preview
                </div>
              )}
            </div>
            <div className="absolute bottom-3 left-3 right-3 flex justify-center gap-2">
              <button
                type="button"
                className="no-drag rounded-lg bg-black/50 px-3 py-1.5 text-xs text-white backdrop-blur-md"
                onClick={() => showToast('Playback: engine hook Phase 2')}
              >
                ▶ Pause
              </button>
              <button
                type="button"
                className="no-drag rounded-lg bg-black/50 px-3 py-1.5 text-xs text-white backdrop-blur-md"
                onClick={() => void window.wallz.wallpaperPreview({ wallpaperId: w.id })}
              >
                Float preview
              </button>
            </div>
          </div>

          <div className="flex max-h-[55vh] flex-1 flex-col overflow-y-auto lg:max-h-none">
            <div className="border-b border-lux-border p-5">
              <h2 className="font-display text-[22px] font-extrabold text-lux-text">{w.title}</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge tone="purple">{typeLabel(w)}</Badge>
                {w.tags.slice(0, 4).map((t) => (
                  <span key={t} className="text-xs text-lux-muted">
                    #{t}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-lux-muted">♥ — · ⬇ — · ★ —</p>
              <label className="mt-4 block text-[10px] font-semibold uppercase tracking-wider text-lux-muted">Apply to</label>
              <select
                value={selectedDisplayId ?? ''}
                onChange={(e) => setSelectedDisplayId(Number(e.target.value))}
                className="no-drag mt-1 w-full rounded-xl border border-lux-border bg-lux-bg-3 px-3 py-2 text-sm text-lux-text outline-none focus:border-lux-border-active"
              >
                {displays.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label} — {d.bounds.width}×{d.bounds.height}
                  </option>
                ))}
              </select>
              <Button variant="primary" className="mt-4 w-full" onClick={() => void apply()}>
                Apply now
              </Button>
              <Button variant="ghost" className="mt-2 w-full" onClick={() => showToast('Collections: Phase 3')}>
                Add to collection
              </Button>
            </div>

            <div className="flex gap-1 border-b border-lux-border px-2 pt-2">
              {(
                [
                  ['customize', 'Customize'],
                  ['schedule', 'Schedule'],
                  ['info', 'Info']
                ] as const
              ).map(([id, lab]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`no-drag rounded-t-lg px-3 py-2 text-xs font-semibold transition ${
                    tab === id ? 'bg-lux-bg-3 text-lux-accent-light' : 'text-lux-muted hover:text-lux-text'
                  }`}
                >
                  {lab}
                </button>
              ))}
            </div>

            <div className="flex-1 space-y-4 p-5">
              {tab === 'customize' && (
                <>
                  <label className="block text-xs text-lux-text-2">
                    Playback speed ×{speed.toFixed(1)}
                    <input
                      type="range"
                      min={0.25}
                      max={4}
                      step={0.05}
                      value={speed}
                      onChange={(e) => setSpeed(Number(e.target.value))}
                      className="mt-1 w-full accent-lux-accent"
                    />
                  </label>
                  <label className="block text-xs text-lux-text-2">
                    Brightness {bright}%
                    <input
                      type="range"
                      min={0}
                      max={200}
                      value={bright}
                      onChange={(e) => setBright(Number(e.target.value))}
                      className="mt-1 w-full accent-lux-accent"
                    />
                  </label>
                  <p className="text-[10px] text-lux-muted">
                    Contrast, saturation, post-FX (bloom, grain) ship with the effects pipeline.
                  </p>
                </>
              )}
              {tab === 'schedule' && (
                <p className="text-sm text-lux-muted">Time windows, weekdays, and weather triggers are planned for Phase 3.</p>
              )}
              {tab === 'info' && (
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-lux-muted">Resolution</dt>
                    <dd className="font-mono text-lux-text">
                      {w.width && w.height ? `${w.width}×${w.height}` : '—'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-lux-muted">FPS</dt>
                    <dd className="font-mono text-lux-text">{w.fps ?? '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-lux-muted">Kind</dt>
                    <dd className="text-lux-text">{w.kind}</dd>
                  </div>
                  <div className="mt-4 break-all text-xs text-lux-muted">{w.sourcePath}</div>
                </dl>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}
