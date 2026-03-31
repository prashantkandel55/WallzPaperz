import Database from 'better-sqlite3'
import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import type { WallpaperKind, WallpaperRecord } from '../shared/wallpaper'

function rowToRecord(row: Record<string, unknown>): WallpaperRecord {
  return {
    id: String(row.id),
    title: String(row.title),
    sourcePath: String(row.source_path),
    kind: row.kind as WallpaperKind,
    hash: String(row.hash),
    tags: JSON.parse(String(row.tags || '[]')) as string[],
    width: row.width == null ? null : Number(row.width),
    height: row.height == null ? null : Number(row.height),
    durationMs: row.duration_ms == null ? null : Number(row.duration_ms),
    fps: row.fps == null ? null : Number(row.fps),
    thumbnailPath: row.thumbnail_path == null ? null : String(row.thumbnail_path),
    createdAt: Number(row.created_at),
    builtinId: row.builtin_id == null ? null : String(row.builtin_id)
  }
}

export class LibraryDatabase {
  private db: Database.Database

  constructor(dbPath: string) {
    mkdirSync(dirname(dbPath), { recursive: true })
    this.db = new Database(dbPath)
    this.db.pragma('journal_mode = WAL')
    this.migrate()
  }

  private migrate(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS wallpapers (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        source_path TEXT NOT NULL,
        kind TEXT NOT NULL,
        hash TEXT NOT NULL UNIQUE,
        tags TEXT NOT NULL DEFAULT '[]',
        width INTEGER,
        height INTEGER,
        duration_ms INTEGER,
        fps REAL,
        thumbnail_path TEXT,
        created_at INTEGER NOT NULL,
        builtin_id TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_wallpapers_kind ON wallpapers(kind);
      CREATE INDEX IF NOT EXISTS idx_wallpapers_created ON wallpapers(created_at);
    `)
  }

  findByHash(hash: string): WallpaperRecord | null {
    const row = this.db.prepare('SELECT * FROM wallpapers WHERE hash = ?').get(hash) as
      | Record<string, unknown>
      | undefined
    return row ? rowToRecord(row) : null
  }

  insert(record: Omit<WallpaperRecord, 'id' | 'createdAt'> & { id?: string }): WallpaperRecord {
    const id = record.id ?? randomUUID()
    const createdAt = Date.now()
    this.db
      .prepare(
        `INSERT INTO wallpapers (
          id, title, source_path, kind, hash, tags, width, height, duration_ms, fps, thumbnail_path, created_at, builtin_id
        ) VALUES (
          @id, @title, @source_path, @kind, @hash, @tags, @width, @height, @duration_ms, @fps, @thumbnail_path, @created_at, @builtin_id
        )`
      )
      .run({
        id,
        title: record.title,
        source_path: record.sourcePath,
        kind: record.kind,
        hash: record.hash,
        tags: JSON.stringify(record.tags),
        width: record.width,
        height: record.height,
        duration_ms: record.durationMs,
        fps: record.fps,
        thumbnail_path: record.thumbnailPath,
        created_at: createdAt,
        builtin_id: record.builtinId
      })
    return this.getById(id)!
  }

  getById(id: string): WallpaperRecord | null {
    const row = this.db.prepare('SELECT * FROM wallpapers WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined
    return row ? rowToRecord(row) : null
  }

  list(): WallpaperRecord[] {
    const rows = this.db.prepare('SELECT * FROM wallpapers ORDER BY created_at DESC').all() as Record<
      string,
      unknown
    >[]
    return rows.map(rowToRecord)
  }

  search(query: { kind?: WallpaperKind; tag?: string; q?: string }): WallpaperRecord[] {
    let sql = 'SELECT * FROM wallpapers WHERE 1=1'
    const params: Record<string, string> = {}
    if (query.kind) {
      sql += ' AND kind = @kind'
      params.kind = query.kind
    }
    if (query.tag) {
      sql += ' AND tags LIKE @tag'
      params.tag = `%${query.tag}%`
    }
    if (query.q) {
      sql += ' AND (title LIKE @q OR tags LIKE @q)'
      params.q = `%${query.q}%`
    }
    sql += ' ORDER BY created_at DESC'
    const rows = this.db.prepare(sql).all(params) as Record<string, unknown>[]
    return rows.map(rowToRecord)
  }

  delete(id: string): boolean {
    const r = this.db.prepare('DELETE FROM wallpapers WHERE id = ?').run(id)
    return r.changes > 0
  }

  close(): void {
    this.db.close()
  }
}
