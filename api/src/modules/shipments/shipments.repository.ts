import { and, asc, desc, eq, like, or, sql } from 'drizzle-orm';
import type { AppDatabase } from '../../db';
import {
  shipments,
  shipmentEvents,
  notifications,
  type ShipmentEntity,
} from '../../db/schema';
import type {
  IShipmentsRepository,
  NormalizedShipmentsFilter,
  SortableShipmentColumn,
  UpdateShipmentStatusCommand,
} from './shipments.contract';

const SORT_COLUMN_MAP: Record<
  SortableShipmentColumn,
  | typeof shipments.id
  | typeof shipments.trackingNumber
  | typeof shipments.status
  | typeof shipments.origin
  | typeof shipments.destination
  | typeof shipments.date
  | typeof shipments.value
> = {
  id: shipments.id,
  trackingNumber: shipments.trackingNumber,
  status: shipments.status,
  origin: shipments.origin,
  destination: shipments.destination,
  date: shipments.date,
  value: shipments.value,
};

/**
 * Single Responsibility Principle (SRP):
 * Handles SQLite queries and ACID transactions for shipments and timeline events.
 */
export class SqliteShipmentsRepository implements IShipmentsRepository {
  constructor(private readonly database: AppDatabase) {}

  async findById(shipmentId: string): Promise<ShipmentEntity | null> {
    const row = this.database
      .select()
      .from(shipments)
      .where(eq(shipments.id, shipmentId))
      .get();

    return row ?? null;
  }

  async findPaginated(
    filter: NormalizedShipmentsFilter
  ): Promise<{ rows: ShipmentEntity[]; totalCount: number }> {
    const conditions = [];

    if (filter.status) {
      conditions.push(eq(shipments.status, filter.status));
    }

    if (filter.search) {
      const pattern = `%${filter.search}%`;
      conditions.push(
        or(
          like(shipments.id, pattern),
          like(shipments.trackingNumber, pattern),
          like(shipments.origin, pattern),
          like(shipments.destination, pattern)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const sortColumn = SORT_COLUMN_MAP[filter.sortField] ?? shipments.id;

    const [countRow] = await this.database
      .select({ count: sql<number>`count(*)` })
      .from(shipments)
      .where(whereClause);

    const totalCount = Number(countRow?.count ?? 0);
    const offset = (filter.page - 1) * filter.pageSize;

    const rows = await this.database
      .select()
      .from(shipments)
      .where(whereClause)
      .orderBy(
        filter.sortOrder === 'desc' ? desc(sortColumn) : asc(sortColumn)
      )
      .limit(filter.pageSize)
      .offset(offset);

    return { rows, totalCount };
  }

  async updateStatusWithTimelineEvent(
    command: UpdateShipmentStatusCommand
  ): Promise<ShipmentEntity | null> {
    const updated = this.database.transaction((tx) => {
      tx.update(shipments)
        .set({
          status: command.nextStatus,
          alertNote: command.alertNote,
          estimatedDelivery: command.estimatedDelivery,
          updatedAt: command.updatedAt,
        })
        .where(eq(shipments.id, command.shipmentId))
        .run();

      tx.insert(shipmentEvents).values(command.event).run();

      const updatedRow = tx
        .select()
        .from(shipments)
        .where(eq(shipments.id, command.shipmentId))
        .get();

      if (updatedRow) {
        tx.insert(notifications)
          .values({
            shipmentId: updatedRow.id,
            trackingNumber: updatedRow.trackingNumber,
            title: `Status atualizado: ${command.nextStatus}`,
            message: `A remessa ${updatedRow.id} avançou para "${command.nextStatus}" na Torre de Controle.`,
            time: 'Agora mesmo',
            read: false,
            type:
              command.nextStatus === 'Entregue'
                ? 'success'
                : command.nextStatus === 'Cancelado'
                  ? 'warning'
                  : 'info',
            routeHighlight: `${updatedRow.origin} → ${updatedRow.destination}`,
            createdAt: command.updatedAt,
          })
          .run();
      }

      return updatedRow;
    });

    return updated ?? null;
  }
}
