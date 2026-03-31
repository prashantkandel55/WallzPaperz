# WallzPaperz Ultra

Desktop experience platform built in **Electron 33+**, **React 18**, and **Vite 6** (Tailwind 3 today; Tailwind 4 migration noted in `docs/PHASES.md`). **Phase 1** ships a production-grade **video / HTML / image / GIF** pipeline, **SQLite** library with dedupe, **multi-display apply**, **floating preview**, **`wallzpaperz://` deep links**, and **`electron-updater`** hook. UI follows [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) tokens in `design-system/wallzpaperz/MASTER.md`.

Full product vision (20 wallpaper types, 35+ built-ins, widgets, AI, marketplace) is tracked in **`docs/PHASES.md`** (Phases 2–5).

## Prerequisites

- Node.js 20+
- Windows: build tools for `better-sqlite3` (VS Build Tools, “Desktop development with C++”)
- Optional: FFmpeg on `PATH` for future thumbnails (`fluent-ffmpeg`)

## Scripts

| Command         | Description                               |
| --------------- | ----------------------------------------- |
| `npm install`   | Installs deps + rebuilds native modules   |
| `npm run dev`   | electron-vite dev                         |
| `npm run build` | Compiles to `out/`                        |
| `npm run dist`  | Build + electron-builder → `release/`     |

## Phase 1 layout

| Area | Path / notes |
| ---- | ------------ |
| Main + IPC | `src/main/` (`index.ts`, `wallpaper-engine.ts`, `protocol.ts`, `updater.ts`, …) |
| Preload | `src/preload/` |
| UI shell | `src/renderer/` |
| Built-ins | `resources/builtins/` — **`manifest.json`** (5 scenes), **`manifest.phase2.json`** (next wave) |
| Roadmap | `docs/PHASES.md` |
| Future types | `src/types/ultra.ts` |

### Custom protocol

- Scheme: **`wallzpaperz://`** (privileged; `protocol.handle` in main).
- Packaged app registers as default protocol client when the OS allows; dev uses `electron` + `process.argv[1]` path on Windows.
- Incoming URLs are forwarded to the renderer (`wallz:protocol`) and shown as a toast (extend to apply/import in later phases).

### Auto-updates

- `electron-updater` runs in **packaged** builds only; `build.publish` points at a placeholder generic URL — replace with your release CDN before shipping.

### Desktop layering

Fullscreen wallpaper windows are sized per display. True **behind-desktop-icons** injection is OS-specific (native addons / Phase 5 polish).

## IPC (excerpt)

| Channel | Purpose |
| ------- | ------- |
| `library:*` | Library CRUD / import |
| `wallpaper:apply` | Apply to a display |
| `wallpaper:preview` / `closePreview` / `previewSmaller` / `previewLarger` | Floating preview |
| `ultra:workerStatus` | Phase 1 stubs for FFmpeg / audio / native inject |
| `perf:snapshot` | Host metrics via `systeminformation` |

## License

MIT
