import { useEffect, useState } from 'react'

export function SettingsView(): JSX.Element {
  const [openAtLogin, setOpenAtLogin] = useState(false)
  const [accent, setAccent] = useState('#F43F5E')
  const [theme, setTheme] = useState<'dark' | 'light' | 'oled'>('dark')

  useEffect(() => {
    void window.wallz.settingsGet().then((s) => {
      if (typeof s.openAtLogin === 'boolean') setOpenAtLogin(s.openAtLogin)
      if (typeof s.accent === 'string') setAccent(s.accent)
      if (s.theme === 'dark' || s.theme === 'light' || s.theme === 'oled') setTheme(s.theme)
    })
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-white">Settings</h1>
        <p className="mt-1 max-w-2xl text-sm text-wallz-muted">
          Preferences persist with electron-store. Hotkeys, telemetry toggles, and backup/restore wire into the same
          surface in later milestones.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="glass-panel flex cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-4">
          <div>
            <p className="font-display text-sm font-semibold text-white">Launch at login</p>
            <p className="text-xs text-wallz-muted">Registers a login item with the OS.</p>
          </div>
          <input
            type="checkbox"
            checked={openAtLogin}
            onChange={async (e) => {
              const v = e.target.checked
              setOpenAtLogin(v)
              await window.wallz.settingsSet({ openAtLogin: v })
            }}
            className="h-5 w-5 cursor-pointer accent-wallz-accent"
          />
        </label>

        <div className="glass-panel rounded-2xl px-4 py-4">
          <p className="font-display text-sm font-semibold text-white">Accent color</p>
          <p className="text-xs text-wallz-muted">Used for neon highlights in the shell.</p>
          <div className="mt-3 flex items-center gap-3">
            <input
              type="color"
              value={accent}
              onChange={async (e) => {
                const v = e.target.value
                setAccent(v)
                await window.wallz.settingsSet({ accent: v })
              }}
              className="h-10 w-14 cursor-pointer rounded-md border border-white/10 bg-transparent"
            />
            <span className="text-xs text-wallz-muted">{accent}</span>
          </div>
        </div>

        <div className="glass-panel rounded-2xl px-4 py-4 md:col-span-2">
          <p className="font-display text-sm font-semibold text-white">Theme</p>
          <p className="text-xs text-wallz-muted">UI theme tokens (full light/OLED polish ships next).</p>
          <select
            value={theme}
            onChange={async (e) => {
              const v = e.target.value as 'dark' | 'light' | 'oled'
              setTheme(v)
              await window.wallz.settingsSet({ theme: v })
            }}
            className="mt-3 w-full cursor-pointer rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-wallz-text outline-none ring-wallz-primary focus:ring-2"
          >
            <option value="dark">Dark (glass + neon)</option>
            <option value="oled">OLED black</option>
            <option value="light">Light (preview)</option>
          </select>
        </div>
      </div>
    </div>
  )
}
