import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import {
  fetchDashboardStats,
  fetchDashboardAnalytics,
  fetchShipments,
  fetchShipmentById,
  fetchNotifications,
  updateShipmentStatus,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  initialNotifications,
} from '../api/mockData';
import type {
  FetchShipmentsParams,
  Shipment,
  ShipmentStatus,
} from '../domain/shipment.types';

export const LOGISTICS_QUERY_KEYS = {
  shipments: (params: FetchShipmentsParams) => ['shipments', params] as const,
  shipmentsRoot: ['shipments'] as const,
  dashboardStats: ['dashboardStats'] as const,
  dashboardAnalytics: ['dashboardAnalytics'] as const,
  notifications: ['notifications'] as const,
  shipmentDetailsRoot: ['shipmentDetails'] as const,
  shipmentDetails: (shipmentId: string) =>
    ['shipmentDetails', shipmentId] as const,
};

export function useDashboardAnalyticsQueries() {
  const statsQuery = useQuery({
    queryKey: LOGISTICS_QUERY_KEYS.dashboardStats,
    queryFn: fetchDashboardStats,
  });

  const analyticsQuery = useQuery({
    queryKey: LOGISTICS_QUERY_KEYS.dashboardAnalytics,
    queryFn: fetchDashboardAnalytics,
  });

  const notificationsQuery = useQuery({
    queryKey: LOGISTICS_QUERY_KEYS.notifications,
    queryFn: fetchNotifications,
    initialData: initialNotifications,
  });

  return {
    stats: statsQuery.data,
    statsLoading: statsQuery.isLoading,
    analytics: analyticsQuery.data,
    analyticsLoading: analyticsQuery.isLoading,
    notifications: notificationsQuery.data ?? initialNotifications,
  };
}

export function useShipmentsQuery(params: FetchShipmentsParams) {
  return useQuery({
    queryKey: LOGISTICS_QUERY_KEYS.shipments(params),
    queryFn: () => fetchShipments(params),
    placeholderData: (prev) => prev,
  });
}

export function useShipmentDetailsQuery(shipmentId: string) {
  return useQuery({
    queryKey: LOGISTICS_QUERY_KEYS.shipmentDetails(shipmentId),
    queryFn: () => fetchShipmentById(shipmentId),
  });
}

export function useNotificationsQuery() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: LOGISTICS_QUERY_KEYS.notifications,
    queryFn: fetchNotifications,
    initialData: initialNotifications,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) => markNotificationAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: LOGISTICS_QUERY_KEYS.notifications,
      });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => markAllNotificationsAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: LOGISTICS_QUERY_KEYS.notifications,
      });
    },
  });

  const notifications = query.data ?? initialNotifications;
  const unreadCount = notifications.filter((n) => !n.read).length;

  return {
    notifications,
    unreadCount,
    markAsRead: (id: number) => markReadMutation.mutate(id),
    markAllAsRead: () => markAllReadMutation.mutate(),
  };
}

/**
 * Single Responsibility Principle (SRP):
 * Centralizes status transition mutation and cross-module cache invalidation
 * across Kanban, Table, Analytics Dashboard, Notifications, and Tracking Tower.
 */
export function useUpdateShipmentStatusMutation(onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      shipmentId,
      newStatus,
    }: {
      shipmentId: string;
      newStatus: ShipmentStatus;
    }) => updateShipmentStatus(shipmentId, newStatus),
    onSuccess: () => {
      onSuccessCallback?.();
      queryClient.invalidateQueries({
        queryKey: LOGISTICS_QUERY_KEYS.shipmentsRoot,
      });
      queryClient.invalidateQueries({
        queryKey: LOGISTICS_QUERY_KEYS.dashboardStats,
      });
      queryClient.invalidateQueries({
        queryKey: LOGISTICS_QUERY_KEYS.dashboardAnalytics,
      });
      queryClient.invalidateQueries({
        queryKey: LOGISTICS_QUERY_KEYS.notifications,
      });
      queryClient.invalidateQueries({
        queryKey: LOGISTICS_QUERY_KEYS.shipmentDetailsRoot,
      });
    },
  });
}

export function exportShipmentsToCsv(
  shipments: Shipment[],
  filename = 'relatorio_logistica.csv'
): void {
  if (!shipments.length) return;

  const header = 'ID,Rastreio,Status,Origem,Destino,Valor\n';
  const rows = shipments
    .map(
      (s) =>
        `${s.id},${s.trackingNumber},${s.status},"${s.origin}","${s.destination}",${s.value}`
    )
    .join('\n');

  const encodedUri = encodeURI(`data:text/csv;charset=utf-8,${header}${rows}`);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
