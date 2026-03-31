import { readFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { app } from 'electron'
import type { WallpaperRecord } from '../shared/wallpaper'

/** Compiled to `out/main/` — resolve project `resources/builtins` without relying on `process.cwd()`. */
const MAIN_DIR = dirname(fileURLToPath(import.meta.url))

export interface BuiltinManifestEntry {
  id: string
  title: string
  file: string
  category: string
  kind: 'shader' | 'html' | 'particle'
}

export function getBuiltinsRoot(): string {
  if (app.isPackaged) {
    return join(process.resourcesPath, 'builtins')
  }
  return join(MAIN_DIR, '../../resources/builtins')
}

export function loadBuiltinManifest(): BuiltinManifestEntry[] {
  const root = getBuiltinsRoot()
  const path = join(root, 'manifest.json')
  if (!existsSync(path)) return []
  const raw = readFileSync(path, 'utf-8')
  return JSON.parse(raw) as BuiltinManifestEntry[]
}

export function builtinHash(id: string): string {
  return `builtin:${id}`
}

export function manifestEntryToRecord(entry: BuiltinManifestEntry): Omit<WallpaperRecord, 'id' | 'createdAt'> {
  const root = getBuiltinsRoot()
  const sourcePath = join(root, entry.file)
  return {
    title: entry.title,
    sourcePath,
    kind: entry.kind === 'shader' ? 'shader' : 'builtin',
    hash: builtinHash(entry.id),
    tags: ['builtin', entry.category.toLowerCase()],
    width: null,
    height: null,
    durationMs: null,
    fps: null,
    thumbnailPath: null,
    builtinId: entry.id
  }
}
