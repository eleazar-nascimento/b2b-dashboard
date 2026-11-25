import type { ILogisticsGateway } from '../domain/logistics.contracts';
import type {
  AppNotification,
  DashboardAnalyticsData,
  DashboardStatsData,
  FetchShipmentsParams,
  FetchShipmentsResponse,
  Shipment,
  ShipmentDetails,
  ShipmentStatus,
} from '../domain/shipment.types';
import type { IHttpClient } from './httpClient';

/**
 * Liskov Substitution & Open/Closed Principles (LSP / OCP):
 * Decorates a primary remote HTTP client with a seamless fallback gateway
 * (such as InMemoryLogisticsStore) when the backend is unavailable.
 */
export class HybridLogisticsGateway implements ILogisticsGateway {
  private readonly http: IHttpClient;
  private readonly fallback: ILogisticsGateway;

  constructor(http: IHttpClient, fallback: ILogisticsGateway) {
    this.http = http;
    this.fallback = fallback;
  }

  async getStats(): Promise<DashboardStatsData> {
    const remote = await this.http.requestJson<DashboardStatsData>(
      '/api/analytics/stats'
    );
    return remote ?? this.fallback.getStats();
  }

  async getCharts(): Promise<DashboardAnalyticsData> {
    const remote = await this.http.requestJson<DashboardAnalyticsData>(
      '/api/analytics/charts'
    );
    return remote ?? this.fallback.getCharts();
  }

  async listShipments(
    params: FetchShipmentsParams
  ): Promise<FetchShipmentsResponse> {
    const qs = new URLSearchParams({
      page: String(params.page),
      pageSize: String(params.pageSize),
      ...(params.status ? { status: params.status } : {}),
      ...(params.search ? { search: params.search } : {}),
      ...(params.sortField ? { sortField: String(params.sortField) } : {}),
      ...(params.sortOrder ? { sortOrder: params.sortOrder } : {}),
    });

    const remote = await this.http.requestJson<FetchShipmentsResponse>(
      `/api/shipments?${qs.toString()}`
    );
    return remote ?? this.fallback.listShipments(params);
  }

  async updateStatus(
    shipmentId: string,
    newStatus: ShipmentStatus
  ): Promise<Shipment | null> {
    const remote = await this.http.requestJson<{
      success: boolean;
      shipment?: Shipment;
    }>(`/api/shipments/${encodeURIComponent(shipmentId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    });

    if (remote?.shipment) {
      return remote.shipment;
    }
    return this.fallback.updateStatus(shipmentId, newStatus);
  }

  async getShipmentById(idOrTracking: string): Promise<ShipmentDetails | null> {
    const remote = await this.http.requestJson<ShipmentDetails>(
      `/api/tracking/${encodeURIComponent(idOrTracking.trim())}`
    );
    return remote ?? this.fallback.getShipmentById(idOrTracking);
  }

  async listNotifications(): Promise<AppNotification[]> {
    const remote =
      await this.http.requestJson<AppNotification[]>('/api/notifications');
    return remote ?? this.fallback.listNotifications();
  }

  async markAsRead(id: number): Promise<AppNotification | null> {
    const remote = await this.http.requestJson<AppNotification>(
      `/api/notifications/${id}/read`,
      { method: 'PATCH' }
    );
    return remote ?? this.fallback.markAsRead(id);
  }

  async markAllAsRead(): Promise<{ success: boolean }> {
    const remote = await this.http.requestJson<{ success: boolean }>(
      '/api/notifications/read-all',
      { method: 'PATCH' }
    );
    return remote ?? this.fallback.markAllAsRead();
  }
}
