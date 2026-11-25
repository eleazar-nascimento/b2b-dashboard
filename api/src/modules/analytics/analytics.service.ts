import { SHIPMENT_STATUS_METADATA } from '../../shared/domain/shipment-status';
import type {
  DashboardChartsDTO,
  DateWindowRow,
  GlobalStatsDTO,
  IAnalyticsRepository,
  MonthlyTrendDTO,
} from './analytics.contract';

const CHRONOLOGICAL_BUCKETS_COUNT = 8;

/**
 * Single Responsibility & Dependency Inversion (SRP / DIP):
 * Pure domain calculations and DTO transformations for executive analytics.
 */
export class AnalyticsService {
  constructor(private readonly repository: IAnalyticsRepository) {}

  async getExecutiveStats(): Promise<GlobalStatsDTO> {
    const raw = await this.repository.getGlobalStats();
    const total = raw.totalShipments;

    const averageTicket = total > 0 ? raw.totalValue / total : 0;
    const deliveryRate =
      total > 0 ? Number(((raw.deliveredCount / total) * 100).toFixed(1)) : 0;

    return {
      ...raw,
      averageTicket,
      deliveryRate,
    };
  }

  async getDashboardCharts(): Promise<DashboardChartsDTO> {
    const [byStatus, byOrigin, byDestination, dailyRows] = await Promise.all([
      this.repository.getStatusDistribution(),
      this.repository.getOriginPerformance(),
      this.repository.getDestinationPerformance(),
      this.repository.getDailyAggregates(),
    ]);

    return {
      statusDistribution: byStatus.map((row) => ({
        ...row,
        color: SHIPMENT_STATUS_METADATA[row.name]?.colorHex ?? '#6366f1',
      })),
      originPerformance: byOrigin.map((row) => ({
        ...row,
        shortHub: this.extractCityName(row.hub),
      })),
      destinationPerformance: byDestination.map((row) => ({
        ...row,
        shortHub: this.extractCityName(row.hub),
      })),
      monthlyTrend: this.buildChronologicalTrend(dailyRows),
    };
  }

  private extractCityName(hubLabel: string): string {
    return hubLabel.split(',')[0]?.trim() || hubLabel;
  }

  private buildChronologicalTrend(
    dailyRows: DateWindowRow[]
  ): MonthlyTrendDTO[] {
    if (dailyRows.length === 0) return [];

    const bucketSize = Math.max(
      1,
      Math.ceil(dailyRows.length / CHRONOLOGICAL_BUCKETS_COUNT)
    );
    const trend: MonthlyTrendDTO[] = [];

    for (let i = 0; i < dailyRows.length; i += bucketSize) {
      const windowRows = dailyRows.slice(i, i + bucketSize);
      const firstDate = windowRows[0]?.date;
      const periodLabel = firstDate
        ? firstDate.slice(5).replace('-', '/')
        : `P${i + 1}`;

      const totals = windowRows.reduce(
        (acc, curr) => ({
          remessas: acc.remessas + Number(curr.shipments),
          entregues: acc.entregues + Number(curr.delivered),
          emTransito: acc.emTransito + Number(curr.inTransit),
          totalValue: acc.totalValue + Number(curr.totalValue),
        }),
        { remessas: 0, entregues: 0, emTransito: 0, totalValue: 0 }
      );

      trend.push({
        period: periodLabel,
        remessas: totals.remessas,
        entregues: totals.entregues,
        emTransito: totals.emTransito,
        receitaMilhares: Math.round(totals.totalValue / 1000),
      });
    }

    return trend;
  }
}
