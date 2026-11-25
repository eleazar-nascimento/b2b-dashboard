import type { ShipmentEntity, ShipmentEventEntity } from '../../db/schema';
import type { TimelineStepId } from '../../shared/domain/shipment-status';

export interface ShipmentTimelineStepDTO {
  readonly id: TimelineStepId;
  readonly title: string;
  readonly description: string;
  readonly timestamp: string;
  readonly location: string;
  readonly completed: boolean;
  readonly current: boolean;
  readonly isWarning?: boolean;
}

export interface ShipmentCargoItemDTO {
  readonly id: string;
  readonly name: string;
  readonly sku: string;
  readonly quantity: number;
  readonly weightKg: number;
  readonly unitPrice: number;
}

export interface ShipmentDetailsDTO extends ShipmentEntity {
  readonly progressPercentage: number;
  readonly currentStepId: TimelineStepId;
  readonly lastUpdatedLabel: string;
  readonly timeline: ShipmentTimelineStepDTO[];
  readonly cargoItems: ShipmentCargoItemDTO[];
  readonly recipient: {
    readonly company: string;
    readonly contact: string;
    readonly street: string;
    readonly dock: string;
    readonly cityState: string;
    readonly zipCode: string;
  };
}

/**
 * Interface Segregation & Dependency Inversion (ISP / DIP):
 * Read-only port for retrieving a single shipment and its audit events.
 */
export interface ITrackingRepository {
  findByIdOrTrackingNumber(identifier: string): Promise<ShipmentEntity | null>;
  findEventsByShipmentId(shipmentId: string): Promise<ShipmentEventEntity[]>;
}
