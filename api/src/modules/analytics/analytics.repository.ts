import { asc, sql } from 'drizzle-orm';
import type { AppDatabase } from '../../db';
import { shipments } from '../../db/schema';
import type {
  DateWindowRow,
  DestinationHubPerformanceRow,
  GlobalStatsAggregate,
  IAnalyticsRepository,
  OriginHubPerformanceRow,
  StatusDistributionRow,
} from './analytics.contract';

/**
 * Single Responsibility Principle (SRP):
 * Encapsulates only SQLite Drizzle aggregation queries for analytics.
 */
export class SqliteAnalyticsRepository implements IAnalyticsRepository {
  constructor(private readonly database: AppDatabase) {}

  async getGlobalStats(): Promise<GlobalStatsAggregate> {
    const row = this.database
      .select({
        totalShipments: sql<number>`count(*)`,
        totalValue: sql<number>`coalesce(sum(${shipments.value}), 0)`,
        deliveredCount: sql<number>`coalesce(sum(case when ${shipments.status} = 'Entregue' then 1 else 0 end), 0)`,
        inTransitCount: sql<number>`coalesce(sum(case when ${shipments.status} = 'Em Trânsito' then 1 else 0 end), 0)`,
        pendingCount: sql<number>`coalesce(sum(case when ${shipments.status} = 'Pendente' then 1 else 0 end), 0)`,
        canceledCount: sql<number>`coalesce(sum(case when ${shipments.status} = 'Cancelado' then 1 else 0 end), 0)`,
      })
      .from(shipments)
      .get();

    return {
      totalShipments: Number(row?.totalShipments ?? 0),
      totalValue: Number(row?.totalValue ?? 0),
      deliveredCount: Number(row?.deliveredCount ?? 0),
      inTransitCount: Number(row?.inTransitCount ?? 0),
      pendingCount: Number(row?.pendingCount ?? 0),
      canceledCount: Number(row?.canceledCount ?? 0),
    };
  }

  async getStatusDistribution(): Promise<StatusDistributionRow[]> {
    return this.database
      .select({
        name: shipments.status,
        value: sql<number>`count(*)`,
        totalValue: sql<number>`round(coalesce(sum(${shipments.value}), 0))`,
      })
      .from(shipments)
      .groupBy(shipments.status)
      .all();
  }

  async getOriginPerformance(): Promise<OriginHubPerformanceRow[]> {
    return this.database
      .select({
        hub: shipments.origin,
        shipments: sql<number>`count(*)`,
        delivered: sql<number>`coalesce(sum(case when ${shipments.status} = 'Entregue' then 1 else 0 end), 0)`,
        inTransit: sql<number>`coalesce(sum(case when ${shipments.status} = 'Em Trânsito' then 1 else 0 end), 0)`,
        totalValue: sql<number>`round(coalesce(sum(${shipments.value}), 0))`,
      })
      .from(shipments)
      .groupBy(shipments.origin)
      .all();
  }

  async getDestinationPerformance(): Promise<DestinationHubPerformanceRow[]> {
    return this.database
      .select({
        hub: shipments.destination,
        shipments: sql<number>`count(*)`,
        totalValue: sql<number>`round(coalesce(sum(${shipments.value}), 0))`,
      })
      .from(shipments)
      .groupBy(shipments.destination)
      .all();
  }

  async getDailyAggregates(): Promise<DateWindowRow[]> {
    return this.database
      .select({
        date: shipments.date,
        shipments: sql<number>`count(*)`,
        delivered: sql<number>`coalesce(sum(case when ${shipments.status} = 'Entregue' then 1 else 0 end), 0)`,
        inTransit: sql<number>`coalesce(sum(case when ${shipments.status} = 'Em Trânsito' then 1 else 0 end), 0)`,
        totalValue: sql<number>`coalesce(sum(${shipments.value}), 0)`,
      })
      .from(shipments)
      .groupBy(shipments.date)
      .orderBy(asc(shipments.date))
      .all();
  }
}
