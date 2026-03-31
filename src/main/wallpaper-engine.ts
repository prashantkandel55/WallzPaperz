import { BrowserWindow, screen } from 'electron'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, join } from 'node:path'
import type { WallpaperKind } from '../shared/wallpaper'

const __dirname = dirname(fileURLToPath(import.meta.url))

function isDev(): boolean {
  return !!process.env['ELECTRON_RENDERER_URL']
}

function shellUrl(): string {
  if (isDev() && process.env['ELECTRON_RENDERER_URL']) {
    return `${process.env['ELECTRON_RENDERER_URL']}/wallpaper-shell.html`
  }
  return join(__dirname, '../renderer/wallpaper-shell.html')
}

export interface AppliedWallpaperState {
  displayId: number
  sourcePath: string
  kind: WallpaperKind
  playbackRate?: number
  muted?: boolean
}

export type PreviewWallpaperPayload = {
  sourcePath: string
  kind: WallpaperKind
  playbackRate?: number
  muted?: boolean
}

export type PreviewStatePayload = {
  open: boolean
  sizeLabel: string
  sizeIndex: number
  atMin: boolean
  atMax: boolean
}

const PREVIEW_SIZES = [
  { label: 'Small', w: 480, h: 270 },
  { label: 'Medium', w: 720, h: 405 },
  { label: 'Large', w: 960, h: 540 },
  { label: 'XL', w: 1280, h: 720 }
]

function createWallpaperWebPrefs(): Electron.WebPreferences {
  return {
    sandbox: false,
    contextIsolation: true,
    nodeIntegration: false,
    backgroundThrottling: false,
    webSecurity: false
  }
}

/** Fullscreen engine windows per display. Preview uses a separate framed, resizable window. */
export class WallpaperEngine {
  private windows = new Map<number, BrowserWindow>()
  private previewWindow: BrowserWindow | null = null
  private previewSizeIndex = 2
  private onPreviewState?: (s: PreviewStatePayload) => void

  constructor(onPreviewState?: (s: PreviewStatePayload) => void) {
    this.onPreviewState = onPreviewState
  }

  private emitPreviewState(): void {
    const open = this.previewWindow != null && !this.previewWindow.isDestroyed()
    const size = PREVIEW_SIZES[this.previewSizeIndex]
    this.onPreviewState?.({
      open,
      sizeLabel: size.label,
      sizeIndex: this.previewSizeIndex,
      atMin: this.previewSizeIndex <= 0,
      atMax: this.previewSizeIndex >= PREVIEW_SIZES.length - 1
    })
  }

  dispose(): void {
    this.closePreview()
    for (const w of this.windows.values()) {
      if (!w.isDestroyed()) w.destroy()
    }
    this.windows.clear()
  }

  closePreview(): void {
    if (this.previewWindow && !this.previewWindow.isDestroyed()) {
      this.previewWindow.destroy()
    }
    this.previewWindow = null
    this.emitPreviewState()
  }

  previewSmaller(): void {
    if (this.previewSizeIndex > 0) {
      this.previewSizeIndex--
      this.refitPreviewWindow()
    }
  }

  previewLarger(): void {
    if (this.previewSizeIndex < PREVIEW_SIZES.length - 1) {
      this.previewSizeIndex++
      this.refitPreviewWindow()
    }
  }

  private refitPreviewWindow(): void {
    const win = this.previewWindow
    if (!win || win.isDestroyed()) return
    const { w, h } = PREVIEW_SIZES[this.previewSizeIndex]
    win.setContentSize(w, h)
    const primary = screen.getPrimaryDisplay()
    const { width: sw, height: sh, x: sx, y: sy } = primary.workArea
    const b = win.getBounds()
    const x = Math.round(sx + (sw - b.width) / 2)
    const y = Math.round(sy + (sh - b.height) / 2)
    win.setPosition(x, y)
    this.emitPreviewState()
  }

  async openPreview(payload: PreviewWallpaperPayload): Promise<void> {
    this.closePreview()

    const { w, h } = PREVIEW_SIZES[this.previewSizeIndex]
    const primary = screen.getPrimaryDisplay()
    const { width: sw, height: sh, x: sx, y: sy } = primary.workArea
    const x = Math.round(sx + (sw - w) / 2)
    const y = Math.round(sy + (sh - h) / 2)

    const win = new BrowserWindow({
      x,
      y,
      width: w,
      height: h,
      useContentSize: true,
      frame: true,
      title: 'WallzPaperz Ultra — Preview',
      show: false,
      minimizable: true,
      maximizable: true,
      resizable: true,
      fullscreenable: false,
      backgroundColor: '#000000',
      alwaysOnTop: true,
      webPreferences: createWallpaperWebPrefs()
    })

    this.previewWindow = win
    win.on('closed', () => {
      if (this.previewWindow === win) {
        this.previewWindow = null
        this.emitPreviewState()
      }
    })

    await this.loadContent(win, payload)
    win.show()
    this.emitPreviewState()
  }

  private ensureWindow(displayId: number): BrowserWindow {
    const existing = this.windows.get(displayId)
    if (existing && !existing.isDestroyed()) return existing

    const display = screen.getAllDisplays().find((d) => d.id === displayId) ?? screen.getPrimaryDisplay()
    const { x, y, width, height } = display.bounds

    const win = new BrowserWindow({
      x,
      y,
      width,
      height,
      frame: false,
      show: false,
      skipTaskbar: true,
      resizable: false,
      movable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      transparent: false,
      hasShadow: false,
      backgroundColor: '#000000',
      webPreferences: createWallpaperWebPrefs()
    })

    win.setMenuBarVisibility(false)
    try {
      win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
    } catch {
      /* optional on some Linux WMs */
    }

    this.windows.set(displayId, win)
    return win
  }

  private async loadContent(
    win: BrowserWindow,
    state: Pick<AppliedWallpaperState, 'sourcePath' | 'kind' | 'playbackRate' | 'muted'>
  ): Promise<void> {
    if (state.kind === 'html' || state.kind === 'builtin' || state.kind === 'shader') {
      const href = pathToFileURL(state.sourcePath).href
      await win.loadURL(href)
      return
    }

    const url = shellUrl()
    if (isDev() && process.env['ELECTRON_RENDERER_URL']) {
      await win.loadURL(url)
    } else {
      await win.loadFile(url)
    }

    const mediaHref = pathToFileURL(state.sourcePath).href
    const mode = state.kind === 'image' || state.kind === 'gif' ? 'image' : 'video'

    await win.webContents.executeJavaScript(`
      window.__wallzApply?.(${JSON.stringify({
        mode,
        src: mediaHref,
        playbackRate: state.playbackRate ?? 1,
        muted: state.muted ?? true
      })});
    `)
  }

  async apply(state: AppliedWallpaperState): Promise<void> {
    const win = this.ensureWindow(state.displayId)
    await this.loadContent(win, state)
    win.show()
  }

  hide(displayId: number): void {
    const w = this.windows.get(displayId)
    if (w && !w.isDestroyed()) w.hide()
  }

  show(displayId: number): void {
    const w = this.windows.get(displayId)
    if (w && !w.isDestroyed()) w.show()
  }
}
