import { contextBridge, ipcRenderer } from 'electron'
import type { DisplayInfo, WallpaperKind, WallpaperRecord } from '../shared/wallpaper'

export type PreviewStatePayload = {
  open: boolean
  sizeLabel: string
  sizeIndex: number
  atMin: boolean
  atMax: boolean
}

export interface WallzApi {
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

const api: WallzApi = {
  displaysList: () => ipcRenderer.invoke('displays:list'),
  libraryList: () => ipcRenderer.invoke('library:list'),
  librarySearch: (query) => ipcRenderer.invoke('library:search', query),
  libraryDelete: (id) => ipcRenderer.invoke('library:delete', id),
  libraryImportPaths: (paths) => ipcRenderer.invoke('library:importPaths', paths),
  wallpaperApply: (payload) => ipcRenderer.invoke('wallpaper:apply', payload),
  wallpaperPreview: (payload) => ipcRenderer.invoke('wallpaper:preview', payload),
  wallpaperClosePreview: () => ipcRenderer.invoke('wallpaper:closePreview'),
  wallpaperPreviewSmaller: () => ipcRenderer.invoke('wallpaper:previewSmaller'),
  wallpaperPreviewLarger: () => ipcRenderer.invoke('wallpaper:previewLarger'),
  onPreviewState: (cb) => {
    const handler = (_e: unknown, s: PreviewStatePayload) => cb(s)
    ipcRenderer.on('wallz:preview-state', handler)
    return () => ipcRenderer.removeListener('wallz:preview-state', handler)
  },
  settingsGet: () => ipcRenderer.invoke('settings:get'),
  settingsSet: (partial) => ipcRenderer.invoke('settings:set', partial),
  shellOpenPath: (path) => ipcRenderer.invoke('shell:openPath', path),
  dialogPickWallpapers: () => ipcRenderer.invoke('dialog:pickWallpapers'),
  appVersion: () => ipcRenderer.invoke('app:version'),
  perfSnapshot: () => ipcRenderer.invoke('perf:snapshot'),
  ultraWorkerStatus: () => ipcRenderer.invoke('ultra:workerStatus'),
  onProtocolUrl: (cb) => {
    const handler = (_e: unknown, url: string) => cb(url)
    ipcRenderer.on('wallz:protocol', handler)
    return () => ipcRenderer.removeListener('wallz:protocol', handler)
  },
  windowMinimize: () => ipcRenderer.invoke('window:minimize'),
  windowMaximizeToggle: () => ipcRenderer.invoke('window:maximizeToggle'),
  windowClose: () => ipcRenderer.invoke('window:close'),
  windowIsMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  appPlatform: () => ipcRenderer.invoke('app:platform')
}

contextBridge.exposeInMainWorld('wallz', api)
