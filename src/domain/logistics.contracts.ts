import type {
  AppNotification,
  DashboardAnalyticsData,
  DashboardStatsData,
  FetchShipmentsParams,
  FetchShipmentsResponse,
  Shipment,
  ShipmentDetails,
  ShipmentStatus,
} from './shipment.types';

/**
 * Interface Segregation Principle (ISP) & Dependency Inversion Principle (DIP):
 * Segregated client-side ports for each logistics domain capability.
 */
export interface IAnalyticsGateway {
  getStats(): Promise<DashboardStatsData>;
  getCharts(): Promise<DashboardAnalyticsData>;
}

export interface IShipmentsGateway {
  listShipments(params: FetchShipmentsParams): Promise<FetchShipmentsResponse>;
  updateStatus(
    shipmentId: string,
    newStatus: ShipmentStatus
  ): Promise<Shipment | null>;
}

export interface ITrackingGateway {
  getShipmentById(idOrTracking: string): Promise<ShipmentDetails | null>;
}

export interface INotificationsGateway {
  listNotifications(): Promise<AppNotification[]>;
  markAsRead(id: number): Promise<AppNotification | null>;
  markAllAsRead(): Promise<{ success: boolean }>;
}

export interface ILogisticsGateway
  extends IAnalyticsGateway,
    IShipmentsGateway,
    ITrackingGateway,
    INotificationsGateway {}
