/// <reference types="vite/client" />

import type { DisplayInfo, WallpaperKind, WallpaperRecord } from '../../shared/wallpaper'

type PreviewStatePayload = {
  open: boolean
  sizeLabel: string
  sizeIndex: number
  atMin: boolean
  atMax: boolean
}

type WallzBridge = {
  displaysList: () => Promise<DisplayInfo[]>
  libraryList: () => Promise<WallpaperRecord[]>
  librarySearch: (query: { kind?: WallpaperKind; tag?: string; q?: string }) => Promise<WallpaperRecord[]>
  libraryDelete: (id: string) => Promise<boolean>
  libraryImportPaths: (paths: string[]) => Promise<{ added: WallpaperRecord[]; skippedDuplicate: string[] }>
  wallpaperApply: (payload: {
    wallpaperId: string
    displayId: number
    playbackRate?: number
    muted?: boolean
  }) => Promise<{ ok: true } | { ok: false; error: string }>
  wallpaperPreview: (payload: { wallpaperId: string }) => Promise<{ ok: true } | { ok: false; error: string }>
  wallpaperClosePreview: () => Promise<void>
  wallpaperPreviewSmaller: () => Promise<void>
  wallpaperPreviewLarger: () => Promise<void>
  onPreviewState: (cb: (state: PreviewStatePayload) => void) => () => void
  settingsGet: () => Promise<Record<string, unknown>>
  settingsSet: (partial: Record<string, unknown>) => Promise<Record<string, unknown>>
  shellOpenPath: (path: string) => Promise<string>
  dialogPickWallpapers: () => Promise<string[]>
  appVersion: () => Promise<string>
  perfSnapshot: () => Promise<unknown>
  ultraWorkerStatus: () => Promise<{
    phase: number
    ffmpegWorker: string
    audioFft: string
    nativeWallpaperInject: string
  }>
  onProtocolUrl: (cb: (url: string) => void) => () => void
  windowMinimize: () => Promise<void>
  windowMaximizeToggle: () => Promise<boolean>
  windowClose: () => Promise<void>
  windowIsMaximized: () => Promise<boolean>
  appPlatform: () => Promise<string>
}

declare global {
  interface Window {
    wallz: WallzBridge
  }
}

export {}
