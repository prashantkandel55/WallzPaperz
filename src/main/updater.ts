import { app } from 'electron'
import { createRequire } from 'node:module'

/** electron-updater is CommonJS; named ESM import breaks under Node's ESM loader. */
const require = createRequire(import.meta.url)
const { autoUpdater } = require('electron-updater') as {
  autoUpdater: import('electron-updater').AppUpdater
}

/** Delta updates + channels wire up in Phase 5; this enables the pipeline hook today. */
export function initAutoUpdater(): void {
  if (!app.isPackaged) return

  autoUpdater.autoDownload = false
  autoUpdater.allowDowngrade = false

  autoUpdater.on('error', () => {
    /* Opt-in telemetry / Sentry in Phase 5 */
  })

  void autoUpdater.checkForUpdates().catch(() => {
    /* No publish URL configured yet — safe to ignore */
  })
}
