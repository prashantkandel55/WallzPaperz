import type { WallpaperRecord } from '../../../../shared/wallpaper'

export const LIBRARY_FILTER_CHIPS = [
  { id: 'all', label: 'All' },
  { id: 'shader', label: 'Shader' },
  { id: 'video', label: 'Video' },
  { id: 'particle', label: 'Particle' },
  { id: 'interactive', label: 'Interactive' },
  { id: 'html', label: 'HTML' },
  { id: 'ai', label: 'AI' }
] as const

export function wallpaperMatchesFilterChip(w: WallpaperRecord, chip: string): boolean {
  switch (chip) {
    case 'all':
      return true
    case 'shader':
      return w.kind === 'shader'
    case 'video':
      return w.kind === 'video'
    case 'particle':
      return (
        Boolean(w.builtinId?.includes('ocean') || w.builtinId?.includes('particle')) ||
        w.tags.some((t) => t.toLowerCase().includes('particle'))
      )
    case 'interactive':
      return (
        w.kind === 'html' ||
        w.kind === 'gif' ||
        Boolean(w.builtinId?.includes('matrix') || w.builtinId?.includes('synthwave'))
      )
    case 'html':
      return w.kind === 'html' || /\.html$/i.test(w.sourcePath)
    case 'ai':
      return w.tags.some((t) => t.toLowerCase().includes('ai'))
    default:
      return true
  }
}

export function typeLabel(w: WallpaperRecord): string {
  if (w.tags.includes('builtin')) {
    if (w.kind === 'shader') return 'WebGL Shader'
    if (w.builtinId?.includes('ocean')) return 'Particle'
    return 'HTML Live'
  }
  if (w.kind === 'video') return 'Video'
  if (w.kind === 'gif') return 'GIF'
  if (w.kind === 'html') return 'HTML'
  if (w.kind === 'shader') return 'Shader'
  if (w.kind === 'image') return 'Image'
  return w.kind
}

/** RGB for card ambient glow / hover shadow */
export function cardAmbientRgb(sourcePath: string): { r: number; g: number; b: number } {
  const f = sourcePath.replace(/\\/g, '/').split('/').pop()?.toLowerCase() ?? ''
  if (f.includes('aurora')) return { r: 80, g: 150, b: 255 }
  if (f.includes('matrix')) return { r: 0, g: 220, b: 90 }
  if (f.includes('synthwave')) return { r: 200, g: 80, b: 180 }
  if (f.includes('ocean')) return { r: 0, g: 180, b: 200 }
  if (f.includes('starfield')) return { r: 150, g: 100, b: 255 }
  if (f.includes('cyberpunk')) return { r: 34, g: 211, b: 238 }
  if (f.includes('lava')) return { r: 251, g: 146, b: 60 }
  if (f.includes('sakura')) return { r: 244, g: 114, b: 182 }
  if (f.includes('galaxy') || f.includes('neon-galaxy')) return { r: 167, g: 139, b: 250 }
  if (f.includes('thunder')) return { r: 96, g: 165, b: 250 }
  return { r: 124, g: 110, b: 247 }
}

export function typePillClass(label: string): string {
  if (label.includes('WebGL') || label.includes('Shader')) return 'bg-lux-accent/25 text-lux-accent-light border-lux-accent/35'
  if (label.includes('HTML')) return 'bg-sky-500/20 text-sky-200 border-sky-400/30'
  if (label.includes('Video')) return 'bg-lux-orange/20 text-lux-orange border-lux-orange/30'
  if (label.includes('Particle')) return 'bg-teal-500/20 text-teal-200 border-teal-400/30'
  if (label === 'GIF' || label === 'Image') return 'bg-lux-muted/30 text-lux-text-2 border-lux-border'
  return 'bg-lux-accent/20 text-lux-accent-light border-lux-border-focus'
}
