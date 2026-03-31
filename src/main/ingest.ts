import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs'
import { basename, extname, join } from 'node:path'
import type { WallpaperKind } from '../shared/wallpaper'

const VIDEO_EXT = new Set(['.mp4', '.mkv', '.webm', '.avi', '.mov', '.m4v'])
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.bmp', '.avif'])
const HTML_EXT = new Set(['.html', '.htm'])

/** Content hash for smaller files; fingerprint for very large media to avoid blocking the UI thread. */
export function hashFileContentSync(absPath: string): string {
  const stat = statSync(absPath)
  const maxBytes = 120 * 1024 * 1024
  const h = createHash('sha256')
  if (stat.size <= maxBytes) {
    h.update(readFileSync(absPath))
  } else {
    h.update(absPath)
    h.update(String(stat.size))
    h.update(String(stat.mtimeMs))
  }
  return h.digest('hex')
}

export function detectKind(absPath: string): WallpaperKind {
  const ext = extname(absPath).toLowerCase()
  if (ext === '.gif') return 'gif'
  if (VIDEO_EXT.has(ext)) return 'video'
  if (HTML_EXT.has(ext)) return 'html'
  if (IMAGE_EXT.has(ext)) return 'image'
  return 'html'
}

export function copyIntoLibrary(absPath: string, libraryDir: string, fileHash: string): string {
  mkdirSync(libraryDir, { recursive: true })
  const ext = extname(absPath) || '.bin'
  const dest = join(libraryDir, `${fileHash.slice(0, 16)}_${basename(absPath, ext)}${ext}`)
  if (!existsSync(dest)) {
    copyFileSync(absPath, dest)
  }
  return dest
}

export function titleFromPath(absPath: string): string {
  const base = basename(absPath)
  const ext = extname(base)
  return ext ? base.slice(0, -ext.length) : base
}
