export type ShipmentStatus =
  | 'Pendente'
  | 'Em Trânsito'
  | 'Entregue'
  | 'Cancelado';

export type TimelineStepId =
  | 'processing'
  | 'shipped'
  | 'in_transit'
  | 'delivered';

export type NotificationType = 'info' | 'warning' | 'success';

export interface Shipment {
  id: string;
  trackingNumber: string;
  status: ShipmentStatus;
  origin: string;
  destination: string;
  date: string;
  value: number;
  alertNote?: string;
  estimatedDelivery?: string;
  carrier?: string;
  recipientName?: string;
  recipientAddress?: string;
}

export interface ShipmentTimelineStep {
  id: TimelineStepId;
  title: string;
  description: string;
  timestamp: string;
  location: string;
  completed: boolean;
  current: boolean;
  isWarning?: boolean;
}

export interface ShipmentCargoItem {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  weightKg: number;
  unitPrice: number;
}

export interface ShipmentDetails extends Shipment {
  progressPercentage: number;
  currentStepId: TimelineStepId;
  lastUpdatedLabel: string;
  timeline: ShipmentTimelineStep[];
  cargoItems: ShipmentCargoItem[];
  recipient: {
    company: string;
    contact: string;
    street: string;
    dock: string;
    cityState: string;
    zipCode: string;
  };
}

export interface AppNotification {
  id: number;
  shipmentId: string;
  trackingNumber: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: NotificationType;
  routeHighlight?: string;
}

export interface FetchShipmentsParams {
  page: number;
  pageSize: number;
  status?: string;
  search?: string;
  sortField?: keyof Shipment | '';
  sortOrder?: 'asc' | 'desc';
}

export interface FetchShipmentsResponse {
  data: Shipment[];
  totalCount: number;
  totalPages: number;
}

export interface DashboardStatsData {
  totalShipments: number;
  totalValue: number;
  deliveredCount: number;
  inTransitCount: number;
  pendingCount: number;
  canceledCount: number;
  averageTicket: number;
  deliveryRate: number;
}

export interface DashboardAnalyticsData {
  statusDistribution: {
    name: ShipmentStatus;
    value: number;
    totalValue: number;
    color: string;
  }[];
  originPerformance: {
    hub: string;
    shortHub: string;
    shipments: number;
    delivered: number;
    inTransit: number;
    totalValue: number;
  }[];
  destinationPerformance: {
    hub: string;
    shortHub: string;
    shipments: number;
    totalValue: number;
  }[];
  monthlyTrend: {
    period: string;
    remessas: number;
    entregues: number;
    emTransito: number;
    receitaMilhares: number;
  }[];
}

/**
 * Open/Closed Principle (OCP):
 * Declarative visual styles and colors per status so components don't repeat conditional chains.
 */
export const SHIPMENT_STATUS_COLORS: Record<ShipmentStatus, string> = {
  Entregue: '#10b981',
  'Em Trânsito': '#6366f1',
  Pendente: '#f59e0b',
  Cancelado: '#f43f5e',
};

export const SHIPMENT_STATUS_BADGE_STYLES: Record<ShipmentStatus, string> = {
  Entregue: 'bg-emerald-50 text-emerald-500 border-emerald-100',
  'Em Trânsito': 'bg-blue-50 text-blue-500 border-blue-100',
  Cancelado: 'bg-rose-50 text-rose-500 border-rose-100',
  Pendente: 'bg-orange-50 text-orange-500 border-orange-100',
};

export function formatCurrencyBRL(
  value: number,
  maximumFractionDigits = 2
): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits,
  }).format(value);
}
