import type { ShipmentStatus } from '../../shared/domain/shipment-status';

export interface GlobalStatsAggregate {
  readonly totalShipments: number;
  readonly totalValue: number;
  readonly deliveredCount: number;
  readonly inTransitCount: number;
  readonly pendingCount: number;
  readonly canceledCount: number;
}

export interface GlobalStatsDTO extends GlobalStatsAggregate {
  readonly averageTicket: number;
  readonly deliveryRate: number;
}

export interface StatusDistributionRow {
  readonly name: ShipmentStatus;
  readonly value: number;
  readonly totalValue: number;
}

export interface StatusDistributionDTO extends StatusDistributionRow {
  readonly color: string;
}

export interface OriginHubPerformanceRow {
  readonly hub: string;
  readonly shipments: number;
  readonly delivered: number;
  readonly inTransit: number;
  readonly totalValue: number;
}

export interface OriginHubPerformanceDTO extends OriginHubPerformanceRow {
  readonly shortHub: string;
}

export interface DestinationHubPerformanceRow {
  readonly hub: string;
  readonly shipments: number;
  readonly totalValue: number;
}

export interface DestinationHubPerformanceDTO
  extends DestinationHubPerformanceRow {
  readonly shortHub: string;
}

export interface DateWindowRow {
  readonly date: string;
  readonly shipments: number;
  readonly delivered: number;
  readonly inTransit: number;
  readonly totalValue: number;
}

export interface MonthlyTrendDTO {
  readonly period: string;
  readonly remessas: number;
  readonly entregues: number;
  readonly emTransito: number;
  readonly receitaMilhares: number;
}

export interface DashboardChartsDTO {
  readonly statusDistribution: StatusDistributionDTO[];
  readonly originPerformance: OriginHubPerformanceDTO[];
  readonly destinationPerformance: DestinationHubPerformanceDTO[];
  readonly monthlyTrend: MonthlyTrendDTO[];
}

/**
 * Interface Segregation & Dependency Inversion (ISP / DIP):
 * AnalyticsService depends strictly on this read-only aggregation port.
 */
export interface IAnalyticsRepository {
  getGlobalStats(): Promise<GlobalStatsAggregate>;
  getStatusDistribution(): Promise<StatusDistributionRow[]>;
  getOriginPerformance(): Promise<OriginHubPerformanceRow[]>;
  getDestinationPerformance(): Promise<DestinationHubPerformanceRow[]>;
  getDailyAggregates(): Promise<DateWindowRow[]>;
}
