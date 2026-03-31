import { useEffect, useState } from 'react'
import { ThemePicker } from './ThemePicker'
import { useWallzStore } from '../../store/useWallzStore'

const sections = [
  { id: 'general', label: 'General' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'performance', label: 'Performance' },
  { id: 'audio', label: 'Audio' },
  { id: 'monitors', label: 'Monitors' },
  { id: 'gaming', label: 'Gaming mode' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'shortcuts', label: 'Shortcuts' },
  { id: 'about', label: 'About' }
] as const

type Section = (typeof sections)[number]['id']

export function SettingsPage(): JSX.Element {
  const [section, setSection] = useState<Section>('general')
  const [openAtLogin, setOpenAtLogin] = useState(false)
  const [accent, setAccent] = useState('#7c6ef7')
  const [theme, setTheme] = useState<'dark' | 'light' | 'oled'>('dark')
  const [luxTheme, setLuxTheme] = useState('obsidian')
  const showToast = useWallzStore((s) => s.showToast)
  const [version, setVersion] = useState('')

  useEffect(() => {
    void window.wallz.settingsGet().then((s) => {
      if (typeof s.openAtLogin === 'boolean') setOpenAtLogin(s.openAtLogin)
      if (typeof s.accent === 'string') setAccent(s.accent)
      if (s.theme === 'dark' || s.theme === 'light' || s.theme === 'oled') setTheme(s.theme)
    })
    void window.wallz.appVersion().then(setVersion)
  }, [])

  return (
    <div className="flex min-h-[520px] flex-col gap-6 pb-12 lg:flex-row lg:gap-8">
      <nav className="flex shrink-0 flex-row gap-2 overflow-x-auto lg:w-52 lg:flex-col lg:gap-1">
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSection(s.id)}
            className={`no-drag whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm font-medium transition lg:w-full ${
              section === s.id ? 'bg-lux-accent/15 text-lux-accent-light' : 'text-lux-text-2 hover:bg-lux-bg-3'
            }`}
          >
            {s.label}
          </button>
        ))}
      </nav>

      <div className="min-w-0 flex-1 space-y-6 rounded-[20px] border border-lux-border bg-lux-bg-2/50 p-6 shadow-card">
        {section === 'general' && (
          <>
            <h2 className="font-display text-xl font-bold text-lux-text">General</h2>
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-lux-border bg-lux-bg-3/50 px-4 py-4">
              <div>
                <p className="font-medium text-lux-text">Launch at login</p>
                <p className="text-xs text-lux-muted">Registers a login item with the OS.</p>
              </div>
              <input
                type="checkbox"
                checked={openAtLogin}
                onChange={async (e) => {
                  const v = e.target.checked
                  setOpenAtLogin(v)
                  await window.wallz.settingsSet({ openAtLogin: v })
                }}
                className="h-5 w-5 accent-lux-accent"
              />
            </label>
            <p className="text-xs text-lux-muted">Language and default monitor follow the main display selector in the top bar.</p>
          </>
        )}

        {section === 'appearance' && (
          <>
            <h2 className="font-display text-xl font-bold text-lux-text">Appearance</h2>
            <div>
              <p className="mb-3 text-sm font-medium text-lux-text-2">Luxury theme</p>
              <ThemePicker active={luxTheme} onSelect={(id) => setLuxTheme(id)} />
              <p className="mt-3 text-xs text-lux-muted">Swatches preview palette direction; full token swap lands next.</p>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-lux-text-2">Accent color</p>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={accent}
                  onChange={async (e) => {
                    const v = e.target.value
                    setAccent(v)
                    await window.wallz.settingsSet({ accent: v })
                  }}
                  className="h-10 w-14 cursor-pointer rounded-lg border border-lux-border bg-transparent"
                />
                <span className="font-mono text-xs text-lux-muted">{accent}</span>
              </div>
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-lux-text-2">Base mode</p>
              <select
                value={theme}
                onChange={async (e) => {
                  const v = e.target.value as 'dark' | 'light' | 'oled'
                  setTheme(v)
                  await window.wallz.settingsSet({ theme: v })
                }}
                className="no-drag w-full max-w-md rounded-xl border border-lux-border bg-lux-bg-3 px-3 py-2 text-sm text-lux-text outline-none focus:border-lux-border-active"
              >
                <option value="dark">Dark</option>
                <option value="oled">OLED black</option>
                <option value="light">Light (preview)</option>
              </select>
            </div>
          </>
        )}

        {section === 'performance' && (
          <>
            <h2 className="font-display text-xl font-bold text-lux-text">Performance</h2>
            <p className="text-sm text-lux-muted">FPS cap, GPU budget, and battery saver tie into the engine. Use the Performance page for live graphs.</p>
          </>
        )}

        {section === 'audio' && (
          <>
            <h2 className="font-display text-xl font-bold text-lux-text">Audio</h2>
            <p className="text-sm text-lux-muted">Audio reactivity and input device selection ship with the FFT worker bridge.</p>
          </>
        )}

        {section === 'monitors' && (
          <>
            <h2 className="font-display text-xl font-bold text-lux-text">Monitors</h2>
            <p className="text-sm text-lux-muted">Visual layout editor and per-display profiles are planned; targets use the top-bar selector today.</p>
          </>
        )}

        {section === 'gaming' && (
          <>
            <h2 className="font-display text-xl font-bold text-lux-text">Gaming mode</h2>
            <p className="text-sm text-lux-muted">Auto-pause when foreground games are detected — exclusions list in Phase 2.</p>
          </>
        )}

        {section === 'cloud' && (
          <>
            <h2 className="font-display text-xl font-bold text-lux-text">Cloud</h2>
            <p className="text-sm text-lux-muted">Account, sync, and backup — offline-first today.</p>
          </>
        )}

        {section === 'shortcuts' && (
          <>
            <h2 className="font-display text-xl font-bold text-lux-text">Shortcuts</h2>
            <p className="text-sm text-lux-muted">Global hotkeys will be editable here (tray + IPC already reserved).</p>
          </>
        )}

        {section === 'about' && (
          <>
            <h2 className="font-display text-xl font-bold text-lux-text">About</h2>
            <p className="text-lux-text">
              <span className="font-mono text-sm">WallzPaperz Ultra</span>
              <span className="ml-2 text-sm text-lux-muted">v{version || '…'}</span>
            </p>
            <button
              type="button"
              onClick={() => showToast('Changelog: see docs/PHASES.md')}
              className="no-drag mt-4 text-sm font-semibold text-lux-accent-light hover:underline"
            >
              Changelog & credits
            </button>
          </>
        )}
      </div>
    </div>
  )
}
