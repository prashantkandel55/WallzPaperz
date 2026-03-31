# Built-in wallpaper sources

Phase 1 ships curated scenes from `resources/builtins/` (copied into the app via `electron-builder` `extraResources`).

Future phases add:

- `shaders/` — raw GLSL for the Creator Studio
- `particles/` — JSON particle universes
- `scenes/` — Three.js / `.wallz3d` bundles
- `html/` — sandboxed web wallpapers

The runtime manifest is `resources/builtins/manifest.json`. Additional packs are listed in `manifest.phase2.json` for Phase 2 seeding.
