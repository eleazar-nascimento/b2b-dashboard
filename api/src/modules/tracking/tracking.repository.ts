import { asc, eq, or } from 'drizzle-orm';
import type { AppDatabase } from '../../db';
import {
  type ShipmentEntity,
  type ShipmentEventEntity,
  shipmentEvents,
  shipments,
} from '../../db/schema';
import type { ITrackingRepository } from './tracking.contract';

export class SqliteTrackingRepository implements ITrackingRepository {
  constructor(private readonly database: AppDatabase) {}

  async findByIdOrTrackingNumber(
    identifier: string
  ): Promise<ShipmentEntity | null> {
    const normalized = identifier.trim().toUpperCase();
    const row = this.database
      .select()
      .from(shipments)
      .where(
        or(
          eq(shipments.id, normalized),
          eq(shipments.trackingNumber, normalized)
        )
      )
      .get();

    return row ?? null;
  }

  async findEventsByShipmentId(
    shipmentId: string
  ): Promise<ShipmentEventEntity[]> {
    return this.database
      .select()
      .from(shipmentEvents)
      .where(eq(shipmentEvents.shipmentId, shipmentId))
      .orderBy(asc(shipmentEvents.id))
      .all();
  }
}
