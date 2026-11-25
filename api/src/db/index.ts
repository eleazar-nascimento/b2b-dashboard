import { Database } from 'bun:sqlite';
import { drizzle, type BunSQLiteDatabase } from 'drizzle-orm/bun-sqlite';
import * as schema from './schema';

const SQLITE_DB_PATH = process.env.SQLITE_DB_PATH || 'nexus_logistics.sqlite';

export type AppDatabase = BunSQLiteDatabase<typeof schema>;

function initializeSqliteSchema(sqliteDb: Database): void {
  sqliteDb.exec('PRAGMA journal_mode = WAL;');
  sqliteDb.exec('PRAGMA foreign_keys = ON;');
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS shipments (
      id TEXT PRIMARY KEY NOT NULL,
      tracking_number TEXT NOT NULL,
      status TEXT NOT NULL,
      origin TEXT NOT NULL,
      destination TEXT NOT NULL,
      date TEXT NOT NULL,
      value REAL NOT NULL,
      alert_note TEXT,
      estimated_delivery TEXT,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_shipments_status ON shipments(status);
    CREATE INDEX IF NOT EXISTS idx_shipments_origin ON shipments(origin);
    CREATE INDEX IF NOT EXISTS idx_shipments_destination ON shipments(destination);
    CREATE INDEX IF NOT EXISTS idx_shipments_tracking ON shipments(tracking_number);

    CREATE TABLE IF NOT EXISTS shipment_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      shipment_id TEXT NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
      step_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      timestamp TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_shipment_events_shipment_id ON shipment_events(shipment_id);

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      shipment_id TEXT NOT NULL,
      tracking_number TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      time TEXT NOT NULL,
      read INTEGER NOT NULL DEFAULT 0,
      type TEXT NOT NULL,
      route_highlight TEXT,
      created_at TEXT NOT NULL
    );
  `);
}

const sqlite = new Database(SQLITE_DB_PATH, { create: true });
initializeSqliteSchema(sqlite);

export const db: AppDatabase = drizzle(sqlite, { schema });
export { sqlite };
