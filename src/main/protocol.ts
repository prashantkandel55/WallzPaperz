import { BrowserWindow, protocol } from 'electron'

export function registerWallzProtocolScheme(): void {
  protocol.registerSchemesAsPrivileged([
    {
      scheme: 'wallzpaperz',
      privileges: {
        standard: true,
        secure: true,
        supportFetchAPI: true,
        corsEnabled: true,
        stream: true
      }
    }
  ])
}

export function registerWallzProtocolHandlers(getMainWindow: () => BrowserWindow | null): void {
  protocol.handle('wallzpaperz', async (request) => {
    const win = getMainWindow()
    if (win && !win.isDestroyed()) {
      win.webContents.send('wallz:protocol', request.url)
      win.show()
      win.focus()
    }
    return new Response(`WallzPaperz Ultra — ${request.url}\n`, {
      status: 200,
      headers: { 'content-type': 'text/plain; charset=utf-8' }
    })
  })
}

export function dispatchProtocolUrl(url: string, getMainWindow: () => BrowserWindow | null): void {
  if (!/^wallzpaperz:\/\//i.test(url)) return
  const win = getMainWindow()
  if (win && !win.isDestroyed()) {
    win.webContents.send('wallz:protocol', url)
    win.show()
    win.focus()
  }
}
