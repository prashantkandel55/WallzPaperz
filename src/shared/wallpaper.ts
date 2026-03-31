export type WallpaperKind =
  | 'video'
  | 'gif'
  | 'html'
  | 'image'
  | 'shader'
  | 'builtin'

export interface WallpaperRecord {
  id: string
  title: string
  sourcePath: string
  kind: WallpaperKind
  hash: string
  tags: string[]
  width: number | null
  height: number | null
  durationMs: number | null
  fps: number | null
  thumbnailPath: string | null
  createdAt: number
  builtinId: string | null
}

export interface DisplayBounds {
  x: number
  y: number
  width: number
  height: number
}

export interface DisplayInfo {
  id: number
  label: string
  bounds: DisplayBounds
  workArea: DisplayBounds
  scaleFactor: number
}

export type NavId = 'library' | 'explore' | 'widgets' | 'creator' | 'settings' | 'performance'
