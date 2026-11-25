import { Database } from 'bun:sqlite';
import { describe, expect, it } from 'bun:test';
import { drizzle } from 'drizzle-orm/bun-sqlite';
import * as schema from '../db/schema';
import { ensureSqliteSeeded } from '../db/seed';
import { SqliteAnalyticsRepository } from '../modules/analytics/analytics.repository';
import { AnalyticsService } from '../modules/analytics/analytics.service';
import { SqliteNotificationsRepository } from '../modules/notifications/notifications.repository';
import { NotificationsService } from '../modules/notifications/notifications.service';
import { SqliteShipmentsRepository } from '../modules/shipments/shipments.repository';
import { ShipmentsService } from '../modules/shipments/shipments.service';
import { SqliteTrackingRepository } from '../modules/tracking/tracking.repository';
import { TrackingService } from '../modules/tracking/tracking.service';
import {
  EntityNotFoundError,
  InvalidPaginationError,
} from '../shared/errors/domain-errors';

function createInMemoryTestDatabase() {
  const sqlite = new Database(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON;');
  sqlite.exec(`
    CREATE TABLE shipments (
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
    CREATE TABLE shipment_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
      shipment_id TEXT NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
      step_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      timestamp TEXT NOT NULL
    );
    CREATE TABLE notifications (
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
  return drizzle(sqlite, { schema });
}

describe('NEXUS Logistics Backend (SOLID Services & SQLite Repositories)', () => {
  it('seeds 10,000 deterministic shipments and calculates executive analytics', async () => {
    const testDb = createInMemoryTestDatabase();
    await ensureSqliteSeeded(testDb);

    const analyticsService = new AnalyticsService(
      new SqliteAnalyticsRepository(testDb)
    );
    const stats = await analyticsService.getExecutiveStats();

    expect(stats.totalShipments).toBe(10000);
    expect(stats.totalValue).toBeGreaterThan(0);
    expect(stats.averageTicket).toBeGreaterThan(450);
    expect(stats.deliveryRate).toBeGreaterThan(0);

    const charts = await analyticsService.getDashboardCharts();
    expect(charts.statusDistribution.length).toBe(4);
    expect(charts.originPerformance.length).toBe(5);
    expect(charts.destinationPerformance.length).toBe(5);
    expect(charts.monthlyTrend.length).toBeGreaterThan(0);
  });

  it('paginates, filters, sorts, and transitions shipment status in Kanban with ACID notification', async () => {
    const testDb = createInMemoryTestDatabase();
    await ensureSqliteSeeded(testDb);

    const shipmentsService = new ShipmentsService(
      new SqliteShipmentsRepository(testDb)
    );
    const notificationsService = new NotificationsService(
      new SqliteNotificationsRepository(testDb)
    );

    const page1 = await shipmentsService.listShipments({
      page: 1,
      pageSize: 20,
      status: 'Em Trânsito',
      sortField: 'value',
      sortOrder: 'desc',
    });

    expect(page1.data.length).toBe(20);
    expect(page1.data[0].status).toBe('Em Trânsito');
    expect(page1.data[0].value).toBeGreaterThanOrEqual(page1.data[1].value);

    // Transition SHP-10080 from Pendente to Em Trânsito
    const updated = await shipmentsService.transitionShipmentStatus(
      'SHP-10080',
      'Em Trânsito'
    );
    expect(updated.status).toBe('Em Trânsito');

    const notifications = await notificationsService.listNotifications();
    expect(notifications[0].shipmentId).toBe('SHP-10080');
    expect(notifications[0].read).toBe(false);

    // Mark notification as read
    const marked = await notificationsService.markAsRead(notifications[0].id);
    expect(marked.read).toBe(true);
  });

  it('validates domain errors on invalid pagination and non-existent shipments', async () => {
    const testDb = createInMemoryTestDatabase();
    await ensureSqliteSeeded(testDb);

    const shipmentsService = new ShipmentsService(
      new SqliteShipmentsRepository(testDb)
    );
    const trackingService = new TrackingService(
      new SqliteTrackingRepository(testDb)
    );

    await expect(
      shipmentsService.listShipments({ page: 0, pageSize: 50 })
    ).rejects.toBeInstanceOf(InvalidPaginationError);

    await expect(
      trackingService.getShipmentDetails('SHP-999999')
    ).rejects.toBeInstanceOf(EntityNotFoundError);

    const details = await trackingService.getShipmentDetails('SHP-10055');
    expect(details.id).toBe('SHP-10055');
    expect(details.timeline.length).toBe(4);
    expect(details.cargoItems.length).toBe(2);
  });
});
