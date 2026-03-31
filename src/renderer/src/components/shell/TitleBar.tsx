import { useEffect, useState } from 'react'

export function TitleBar(): JSX.Element {
  const [platform, setPlatform] = useState('win32')

  useEffect(() => {
    void window.wallz.appPlatform().then(setPlatform)
  }, [])

  const isDarwin = platform === 'darwin'

  return (
    <header
      className="drag-region flex h-[38px] shrink-0 items-center justify-between border-b border-white/[0.06] bg-[rgba(6,6,14,0.78)] px-3 backdrop-blur-[24px]"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      <div className={`flex items-center gap-2 ${isDarwin ? 'w-[72px] pl-2' : ''}`} style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
        {!isDarwin && (
          <div className="no-drag flex gap-2 pl-1">
            <button
              type="button"
              aria-label="Close"
              onClick={() => void window.wallz.windowClose()}
              className="h-3 w-3 rounded-full bg-[#ff5f57] transition hover:brightness-110"
            />
            <button
              type="button"
              aria-label="Minimize"
              onClick={() => void window.wallz.windowMinimize()}
              className="h-3 w-3 rounded-full bg-[#febc2e] transition hover:brightness-110"
            />
            <button
              type="button"
              aria-label="Maximize"
              onClick={() => void window.wallz.windowMaximizeToggle()}
              className="h-3 w-3 rounded-full bg-[#28c840] transition hover:brightness-110"
            />
          </div>
        )}
      </div>
      <span className="pointer-events-none font-display text-[11px] font-semibold tracking-wide text-white/35">
        WallzPaperz Ultra
      </span>
      <div className="w-[72px]" />
    </header>
  )
}
