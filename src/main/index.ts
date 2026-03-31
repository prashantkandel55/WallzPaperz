import { existsSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  nativeImage,
  screen,
  shell,
  Tray,
  Menu
} from 'electron'
import si from 'systeminformation'
import Store from 'electron-store'
import { LibraryDatabase } from './library-db'
import { WallpaperEngine, type PreviewStatePayload } from './wallpaper-engine'
import { copyIntoLibrary, detectKind, hashFileContentSync, titleFromPath } from './ingest'
import { builtinHash, loadBuiltinManifest, manifestEntryToRecord } from './builtins'
import { dispatchProtocolUrl, registerWallzProtocolHandlers, registerWallzProtocolScheme } from './protocol'
import { initAutoUpdater } from './updater'
import type { DisplayInfo, WallpaperRecord } from '../shared/wallpaper'

const __dirname = dirname(fileURLToPath(import.meta.url))

registerWallzProtocolScheme()

function preloadScriptPath(): string {
  const base = join(__dirname, '../preload/index')
  if (existsSync(`${base}.js`)) return `${base}.js`
  return `${base}.mjs`
}

type WallzStore = {
  openAtLogin: boolean
  theme: 'dark' | 'light' | 'oled'
  accent: string
  lastAppliedWallpaperId: string | null
  lastDisplayId: number | null
  privacyNoTelemetry: boolean
}

const store = new Store<WallzStore>({
  defaults: {
    openAtLogin: false,
    theme: 'dark',
    accent: '#F43F5E',
    lastAppliedWallpaperId: null,
    lastDisplayId: null,
    privacyNoTelemetry: true
  }
})

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let db: LibraryDatabase | null = null

function broadcastPreviewState(s: PreviewStatePayload): void {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('wallz:preview-state', s)
  }
}

const engine = new WallpaperEngine(broadcastPreviewState)
let paused = false

function userDataPaths() {
  const lib = join(app.getPath('userData'), 'wallpapers')
  const thumbs = join(app.getPath('userData'), 'thumbnails')
  const dbPath = join(app.getPath('userData'), 'library.db')
  mkdirSync(lib, { recursive: true })
  mkdirSync(thumbs, { recursive: true })
  return { lib, thumbs, dbPath }
}

function seedBuiltins(database: LibraryDatabase): void {
  for (const entry of loadBuiltinManifest()) {
    const hash = builtinHash(entry.id)
    if (database.findByHash(hash)) continue
    database.insert({ ...manifestEntryToRecord(entry), id: entry.id })
  }
}

function mapDisplays(): DisplayInfo[] {
  return screen.getAllDisplays().map((d, i) => ({
    id: d.id,
    label: `Display ${i + 1}`,
    bounds: d.bounds,
    workArea: d.workArea,
    scaleFactor: d.scaleFactor
  }))
}

function createMainWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    show: false,
    frame: false,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'hidden',
    trafficLightPosition: process.platform === 'darwin' ? { x: 12, y: 10 } : undefined,
    backgroundColor: '#0a0a0f',
    webPreferences: {
      preload: preloadScriptPath(),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => mainWindow?.show())

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    void mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    void mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function resolveTrayIcon(): Electron.NativeImage {
  const candidates = [
    join(__dirname, '../../resources/tray-icon.png'),
    join(app.getAppPath(), 'resources/tray-icon.png')
  ]
  for (const p of candidates) {
    if (existsSync(p)) {
      const img = nativeImage.createFromPath(p)
      if (!img.isEmpty()) return img
    }
  }
  // 16×16 solid (valid on Windows tray); fallback if file missing
  return nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAANElEQVQ4y2NgGAWjYBSMglEwCkbBKBh1gImJgYHhP8P/HzEwMPxn+J/BwMAwCkYdAABzHwMJn8nQTAAAAABJRU5ErkJggg=='
  )
}

function buildAppMenu(): void {
  const template: Electron.MenuItemConstructorOptions[] = [
    ...(process.platform === 'darwin'
      ? ([
          {
            label: app.name,
            submenu: [
              { role: 'about' },
              { type: 'separator' },
              { role: 'services' },
              { type: 'separator' },
              { role: 'hide' },
              { role: 'hideOthers' },
              { role: 'unhide' },
              { type: 'separator' },
              { role: 'quit' }
            ]
          }
        ] as Electron.MenuItemConstructorOptions[])
      : []),
    {
      label: 'File',
      submenu: [{ role: 'quit' }]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' }
      ]
    },
    {
      label: 'Window',
      submenu: [{ role: 'minimize' }, { role: 'close' }]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'Learn more',
          click: () => void shell.openExternal('https://github.com')
        }
      ]
    }
  ]
  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

function buildTray(): void {
  try {
    tray?.destroy()
    const raw = resolveTrayIcon()
    const img = raw.getSize().width > 32 || raw.getSize().height > 32 ? raw.resize({ width: 16, height: 16 }) : raw
    tray = new Tray(img)
  } catch (err) {
    console.error('[WallzPaperz] System tray unavailable:', err)
    tray = null
    return
  }
  tray!.setToolTip('WallzPaperz Ultra')
  const menu = Menu.buildFromTemplate([
    {
      label: 'Open WallzPaperz',
      click: () => {
        if (mainWindow) {
          mainWindow.show()
          mainWindow.focus()
        } else {
          createMainWindow()
        }
      }
    },
    {
      label: paused ? 'Resume wallpapers' : 'Pause wallpapers',
      click: () => {
        paused = !paused
        if (paused) {
          for (const d of screen.getAllDisplays()) engine.hide(d.id)
        } else {
          for (const d of screen.getAllDisplays()) engine.show(d.id)
        }
        buildTray()
      }
    },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() }
  ])
  tray!.setContextMenu(menu)
  tray!.on('click', () => {
    if (mainWindow) {
      mainWindow.show()
      mainWindow.focus()
    } else {
      createMainWindow()
    }
  })
}

function registerIpc(): void {
  ipcMain.handle('window:minimize', () => {
    mainWindow?.minimize()
  })
  ipcMain.handle('window:maximizeToggle', () => {
    if (!mainWindow) return false
    if (mainWindow.isMaximized()) mainWindow.unmaximize()
    else mainWindow.maximize()
    return mainWindow.isMaximized()
  })
  ipcMain.handle('window:close', () => {
    mainWindow?.close()
  })
  ipcMain.handle('window:isMaximized', () => mainWindow?.isMaximized() ?? false)
  ipcMain.handle('app:platform', () => process.platform)

  ipcMain.handle('displays:list', () => mapDisplays())

  ipcMain.handle('library:list', () => db?.list() ?? [])

  ipcMain.handle('library:search', (_e, query: { kind?: string; tag?: string; q?: string }) => {
    if (!db) return []
    return db.search(query as Parameters<LibraryDatabase['search']>[0])
  })

  ipcMain.handle('library:delete', (_e, id: string) => db?.delete(id) ?? false)

  ipcMain.handle('library:importPaths', (_e, paths: string[]) => {
    if (!db) return { added: [], skippedDuplicate: [] as string[] }
    const { lib } = userDataPaths()
    const added: WallpaperRecord[] = []
    const skippedDuplicate: string[] = []
    for (const p of paths) {
      try {
        const hash = hashFileContentSync(p)
        if (db.findByHash(hash)) {
          skippedDuplicate.push(p)
          continue
        }
        const dest = copyIntoLibrary(p, lib, hash)
        const kind = detectKind(dest)
        const rec = db.insert({
          title: titleFromPath(p),
          sourcePath: dest,
          kind,
          hash,
          tags: [],
          width: null,
          height: null,
          durationMs: null,
          fps: null,
          thumbnailPath: null,
          builtinId: null
        })
        added.push(rec)
      } catch {
        skippedDuplicate.push(p)
      }
    }
    return { added, skippedDuplicate }
  })

  ipcMain.handle(
    'wallpaper:apply',
    async (_e, payload: { wallpaperId: string; displayId: number; playbackRate?: number; muted?: boolean }) => {
      try {
        const rec = db?.getById(payload.wallpaperId)
        if (!rec) return { ok: false as const, error: 'not_found' }
        if (paused) paused = false
        await engine.apply({
          displayId: payload.displayId,
          sourcePath: rec.sourcePath,
          kind: rec.kind,
          playbackRate: payload.playbackRate,
          muted: payload.muted
        })
        store.set('lastAppliedWallpaperId', rec.id)
        store.set('lastDisplayId', payload.displayId)
        return { ok: true as const }
      } catch (err) {
        console.error('[WallzPaperz] wallpaper:apply', err)
        return { ok: false as const, error: err instanceof Error ? err.message : String(err) }
      }
    }
  )

  ipcMain.handle('wallpaper:preview', async (_e, payload: { wallpaperId: string }) => {
    try {
      const rec = db?.getById(payload.wallpaperId)
      if (!rec) return { ok: false as const, error: 'not_found' }
      await engine.openPreview({
        sourcePath: rec.sourcePath,
        kind: rec.kind,
        muted: true
      })
      return { ok: true as const }
    } catch (err) {
      console.error('[WallzPaperz] wallpaper:preview', err)
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : String(err)
      }
    }
  })

  ipcMain.handle('wallpaper:closePreview', () => {
    engine.closePreview()
  })

  ipcMain.handle('wallpaper:previewSmaller', () => {
    engine.previewSmaller()
  })

  ipcMain.handle('wallpaper:previewLarger', () => {
    engine.previewLarger()
  })

  ipcMain.handle('settings:get', () => store.store)
  ipcMain.handle('settings:set', (_e, partial: Partial<WallzStore>) => {
    for (const [k, v] of Object.entries(partial)) {
      store.set(k as keyof WallzStore, v as never)
    }
    if (partial.openAtLogin != null) {
      app.setLoginItemSettings({ openAtLogin: partial.openAtLogin })
    }
    return store.store
  })

  ipcMain.handle('shell:openPath', (_e, p: string) => shell.openPath(p))
  ipcMain.handle('dialog:pickWallpapers', async () => {
    const r = await dialog.showOpenDialog(mainWindow ?? undefined, {
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: 'Media', extensions: ['mp4', 'webm', 'mkv', 'mov', 'avi', 'gif', 'png', 'jpg', 'jpeg', 'webp', 'html'] }
      ]
    })
    return r.canceled ? [] : r.filePaths
  })

  ipcMain.handle('app:version', () => app.getVersion())

  ipcMain.handle('ultra:workerStatus', () => ({
    phase: 1,
    ffmpegWorker: 'stub',
    audioFft: 'stub',
    nativeWallpaperInject: 'planned'
  }))

  ipcMain.handle('perf:snapshot', async () => {
    try {
      const [load, mem, graphics] = await Promise.all([
        si.currentLoad(),
        si.mem(),
        si.graphics().catch(() => null)
      ])
      return {
        ts: Date.now(),
        load,
        mem,
        graphics
      }
    } catch (err) {
      console.error('[WallzPaperz] perf:snapshot', err)
      return { ts: Date.now(), error: err instanceof Error ? err.message : String(err) }
    }
  })
}

app.whenReady().then(() => {
  const gotLock = app.requestSingleInstanceLock()
  if (!gotLock) {
    app.quit()
    return
  }

  app.on('second-instance', (_event, commandLine) => {
    const deep = commandLine.find((a) => /^wallzpaperz:\/\//i.test(a))
    if (deep) {
      dispatchProtocolUrl(deep, () => mainWindow)
      return
    }
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.show()
      mainWindow.focus()
    }
  })

  registerWallzProtocolHandlers(() => mainWindow)
  initAutoUpdater()

  try {
    if (process.defaultApp) {
      if (process.argv.length >= 2) {
        app.setAsDefaultProtocolClient('wallzpaperz', process.execPath, [resolve(process.argv[1]!)])
      }
    } else {
      app.setAsDefaultProtocolClient('wallzpaperz')
    }
  } catch (err) {
    console.warn('[WallzPaperz Ultra] Could not register wallzpaperz:// handler:', err)
  }

  if (process.platform === 'darwin') {
    app.on('open-url', (event, url) => {
      event.preventDefault()
      dispatchProtocolUrl(url, () => mainWindow)
    })
  }

  const { dbPath } = userDataPaths()
  try {
    db = new LibraryDatabase(dbPath)
    seedBuiltins(db)
  } catch (err) {
    console.error('[WallzPaperz] Library database failed:', err)
    dialog.showErrorBox('WallzPaperz Ultra', `Library database could not open:\n${String(err)}`)
    app.quit()
    return
  }
  registerIpc()
  createMainWindow()
  buildAppMenu()
  buildTray()

  app.setLoginItemSettings({ openAtLogin: store.get('openAtLogin') })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    /* keep running in tray on Windows/Linux */
  }
})

app.on('before-quit', () => {
  engine.dispose()
  db?.close()
})
