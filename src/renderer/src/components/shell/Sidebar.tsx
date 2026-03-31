import type { NavId } from '../../../../shared/wallpaper'
import { NavItem } from './NavItem'
import { PerfMiniBar } from './PerfMiniBar'
import { useWallzStore } from '../../store/useWallzStore'

const Ico = {
  grid: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6A2.25 2.25 0 0115.75 3.75H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25A2.25 2.25 0 0113.5 8.25V6z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5A2.25 2.25 0 016 11.25h2.25A2.25 2.25 0 0110.5 13.5V18A2.25 2.25 0 018 20.25H6A2.25 2.25 0 013.75 18v-4.5z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 13.5A2.25 2.25 0 0115.75 11.25H18A2.25 2.25 0 0120.25 13.5V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-4.5z" />
    </svg>
  ),
  compass: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m0 12v3M3 12h3m12 0h3" />
    </svg>
  ),
  sliders: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 18h9.75M3.75 6h.375m-.375 12h.375M10.5 12h12m-12 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
    </svg>
  ),
  diamond: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7.794 9-7.794 9L4.206 12 12 3z" />
    </svg>
  ),
  chart: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 9.75a2.25 2.25 0 012.25-2.25h2.25c.621 0 1.125.504 1.125 1.125v12.75c0 .621-.504 1.125-1.125 1.125h-2.25a2.25 2.25 0 01-2.25-2.25V9.75z" />
    </svg>
  ),
  gear: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
}

function SectionLabel({ children, rail }: { children: string; rail?: boolean }): JSX.Element {
  if (rail) return <div className="mb-2 mt-1 h-px w-6 self-center rounded-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
  return (
    <p className="mb-2 flex items-center gap-1.5 px-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/20">
      <span className="text-lux-accent/40">◆</span>
      {children}
    </p>
  )
}

export function Sidebar(props: {
  active: NavId
  onSelect: (id: NavId) => void
  className?: string
  variant?: 'full' | 'rail'
}): JSX.Element {
  const count = useWallzStore((s) => s.library.length)
  const compact = props.variant === 'rail'

  return (
    <aside
      className={`sidebar-aurora flex shrink-0 flex-col px-2.5 py-4 backdrop-blur-xl ${
        compact ? 'w-[60px]' : 'w-[210px]'
      } ${props.className ?? ''}`}
    >
      <div className={`mb-6 ${compact ? 'flex justify-center' : 'px-1'}`}>
        <div className={`flex items-center gap-2.5 ${compact ? 'flex-col' : ''}`}>
          <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#7c6ef7] to-[#f472b6] shadow-glow">
            <span className="font-display text-[15px] font-extrabold text-white">✦</span>
          </div>
          {!compact && (
            <div className="min-w-0">
              <p
                className="bg-gradient-to-r from-[#c4b5fd] to-[#f9a8d4] bg-clip-text font-display text-[15px] font-extrabold tracking-[-0.03em] text-transparent"
              >
                WallzPaperz
              </p>
              <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-white/[0.25]">Ultra · v2.0</p>
            </div>
          )}
        </div>
        {!compact && <div className="mt-4 h-px w-full bg-gradient-to-r from-transparent via-white/[0.12] to-transparent" />}
      </div>

      <SectionLabel rail={compact}>Main</SectionLabel>
      <nav className="flex flex-col gap-1">
        <NavItem
          id="library"
          label="Library"
          active={props.active === 'library'}
          onSelect={props.onSelect}
          icon={Ico.grid}
          badge={compact ? undefined : String(count)}
          badgeTone="purple"
          compact={compact}
        />
        <NavItem
          id="explore"
          label="Explore"
          active={props.active === 'explore'}
          onSelect={props.onSelect}
          icon={Ico.compass}
          badge={compact ? undefined : 'New'}
          badgeTone="green"
          compact={compact}
        />
        <NavItem id="widgets" label="Widgets" active={props.active === 'widgets'} onSelect={props.onSelect} icon={Ico.sliders} compact={compact} />
        <NavItem id="creator" label="Creator" active={props.active === 'creator'} onSelect={props.onSelect} icon={Ico.diamond} compact={compact} />
      </nav>

      <SectionLabel rail={compact}>System</SectionLabel>
      <nav className="mb-2 flex flex-col gap-1">
        <NavItem id="performance" label="Performance" active={props.active === 'performance'} onSelect={props.onSelect} icon={Ico.chart} compact={compact} />
        <NavItem id="settings" label="Settings" active={props.active === 'settings'} onSelect={props.onSelect} icon={Ico.gear} compact={compact} />
      </nav>

      <PerfMiniBar compact={compact} />
    </aside>
  )
}
