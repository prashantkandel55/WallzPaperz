# WallzPaperz Ultra — delivery phases

Long-term vision: desktop experience platform (20 wallpaper types, 35+ built-ins, widgets, AI, marketplace). The codebase ships in **five phases** so each milestone stays shippable.

## Phase 1 (current)

- Electron 28+ main + isolated wallpaper `BrowserWindow`s per monitor + React/Vite shell
- Video / GIF / image / HTML pipeline + library (SQLite) + drag-drop import + dedupe
- Floating preview window (resize / close)
- **Five** curated built-ins (`resources/builtins/manifest.json`)
- Custom protocol `wallzpaperz://` (privileged scheme + `protocol.handle`)
- `electron-updater` hook (packaged builds; set `publish` when releases exist)
- Worker-thread / native-addon **stubs** documented for FFmpeg & OS injection

## Phase 2

- GLSL shader pack loader + particle JSON runtime + 15 additional built-ins (`manifest.phase2.json`)
- Audio loopback + FFT → wallpaper bindings
- Per-wallpaper playback & color grading (subset of the 50+ control list)

## Phase 3

- Widget overlay layer + scheduler + multi-monitor layout editor + Creator Studio (shader editor, trim)

## Phase 4

- AI features (SD API, upscaler hooks), marketplace browser, cloud profile sync, plugin SDK

## Phase 5

- Performance profiler UI, thermal / battery adaptive tier, full test suite, signed CI/CD, crash reporting (opt-in)

## Spec mapping

| Spec folder (proposal) | Actual repo |
| ---------------------- | ----------- |
| `electron/main.ts`     | `src/main/index.ts` + `src/main/*.ts` |
| `electron/wallpaper-window.ts` | `src/main/wallpaper-engine.ts` |
| `src/wallpapers/*`     | `resources/builtins/*` (+ future `src/wallpapers/` sources) |

## Native & workers

OS-level “behind icons” injection requires platform native modules (Windows WorkerW, macOS window levels, Linux WM hints). Phase 1 keeps the `WallzPaperzEngine` seam; native addons land incrementally per OS.
