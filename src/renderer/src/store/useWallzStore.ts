import { create } from 'zustand'
import type { DisplayInfo, NavId, WallpaperRecord } from '../../../shared/wallpaper'

type WallzState = {
  nav: NavId
  library: WallpaperRecord[]
  displays: DisplayInfo[]
  selectedDisplayId: number | null
  filterKind: string
  search: string
  loading: boolean
  toast: string | null
  nowPlaying: WallpaperRecord | null
  modalWallpaper: WallpaperRecord | null
  gridLayout: 'grid' | 'list'
  sidebarCollapsed: boolean
  setNav: (n: NavId) => void
  setFilterKind: (k: string) => void
  setSearch: (q: string) => void
  setSelectedDisplayId: (id: number | null) => void
  setGridLayout: (g: 'grid' | 'list') => void
  setSidebarCollapsed: (v: boolean) => void
  setNowPlaying: (w: WallpaperRecord | null) => void
  openModal: (w: WallpaperRecord) => void
  closeModal: () => void
  refreshLibrary: () => Promise<void>
  refreshDisplays: () => Promise<void>
  showToast: (msg: string) => void
  clearToast: () => void
}

export const useWallzStore = create<WallzState>((set, get) => ({
  nav: 'library',
  library: [],
  displays: [],
  selectedDisplayId: null,
  filterKind: 'all',
  search: '',
  loading: false,
  toast: null,
  nowPlaying: null,
  modalWallpaper: null,
  gridLayout: 'grid',
  sidebarCollapsed: false,
  setNav: (nav) => set({ nav }),
  setFilterKind: (filterKind) => set({ filterKind }),
  setSearch: (search) => set({ search }),
  setSelectedDisplayId: (selectedDisplayId) => set({ selectedDisplayId }),
  setGridLayout: (gridLayout) => set({ gridLayout }),
  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  setNowPlaying: (nowPlaying) => set({ nowPlaying }),
  openModal: (modalWallpaper) => set({ modalWallpaper }),
  closeModal: () => set({ modalWallpaper: null }),
  refreshLibrary: async () => {
    set({ loading: true })
    try {
      const library = await window.wallz.libraryList()
      set({ library })
    } finally {
      set({ loading: false })
    }
  },
  refreshDisplays: async () => {
    const displays = await window.wallz.displaysList()
    const primary = displays[0]
    set({
      displays,
      selectedDisplayId: get().selectedDisplayId ?? primary?.id ?? null
    })
  },
  showToast: (toast) => {
    set({ toast })
    window.setTimeout(() => set({ toast: null }), 3200)
  },
  clearToast: () => set({ toast: null })
}))
