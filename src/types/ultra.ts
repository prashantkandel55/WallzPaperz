/**
 * WallzPaperz Ultra — wallpaper engine taxonomy (Phases 2–4).
 * Phase 1 ships: video, gif, image, html, builtin, shader (mapped from manifest kinds).
 */
export type UltraWallpaperKind =
  | 'video'
  | 'gif'
  | 'html'
  | 'webgl_shader'
  | 'three_scene'
  | 'particles'
  | 'interactive'
  | 'youtube'
  | 'slideshow'
  | 'ai_generated'
  | 'screen_mirror'
  | 'webcam'
  | 'game_engine'
  | 'ascii'
  | 'svg'
  | 'raymarching'
  | 'fluid'
  | 'music_visualizer'
  | 'news_social'
  | 'scripted'

export const ULTRA_PHASE = 1 as const
