import type { ShipmentEntity, NewShipmentEventEntity } from '../../db/schema';
import type { ShipmentStatus } from '../../shared/domain/shipment-status';

export type SortDirection = 'asc' | 'desc';

export type SortableShipmentColumn =
  | 'id'
  | 'trackingNumber'
  | 'status'
  | 'origin'
  | 'destination'
  | 'date'
  | 'value';

export interface ListShipmentsQuery {
  readonly page?: number;
  readonly pageSize?: number;
  readonly status?: string;
  readonly search?: string;
  readonly sortField?: SortableShipmentColumn;
  readonly sortOrder?: SortDirection;
}

export interface NormalizedShipmentsFilter {
  readonly page: number;
  readonly pageSize: number;
  readonly status?: ShipmentStatus;
  readonly search?: string;
  readonly sortField: SortableShipmentColumn;
  readonly sortOrder: SortDirection;
}

export interface PaginatedShipmentsDTO {
  readonly data: ShipmentEntity[];
  readonly totalCount: number;
  readonly totalPages: number;
}

export interface UpdateShipmentStatusCommand {
  readonly shipmentId: string;
  readonly nextStatus: ShipmentStatus;
  readonly alertNote: string;
  readonly estimatedDelivery: string;
  readonly updatedAt: string;
  readonly event: NewShipmentEventEntity;
}

/**
 * Interface Segregation & Dependency Inversion (ISP / DIP):
 * Contract for reading and mutating shipments in persistence.
 */
export interface IShipmentsRepository {
  findById(shipmentId: string): Promise<ShipmentEntity | null>;
  findPaginated(
    filter: NormalizedShipmentsFilter
  ): Promise<{ rows: ShipmentEntity[]; totalCount: number }>;
  updateStatusWithTimelineEvent(
    command: UpdateShipmentStatusCommand
  ): Promise<ShipmentEntity | null>;
}
