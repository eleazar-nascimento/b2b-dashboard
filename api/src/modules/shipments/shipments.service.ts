import type { ShipmentEntity } from '../../db/schema';
import {
  SHIPMENT_STATUSES,
  SHIPMENT_STATUS_METADATA,
  type ShipmentStatus,
} from '../../shared/domain/shipment-status';
import {
  EntityNotFoundError,
  InvalidPaginationError,
} from '../../shared/errors/domain-errors';
import type {
  IShipmentsRepository,
  ListShipmentsQuery,
  NormalizedShipmentsFilter,
  PaginatedShipmentsDTO,
  SortableShipmentColumn,
} from './shipments.contract';

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 100;
const MAX_PAGE_SIZE = 500;

const VALID_SORT_COLUMNS = new Set<SortableShipmentColumn>([
  'id',
  'trackingNumber',
  'status',
  'origin',
  'destination',
  'date',
  'value',
]);

/**
 * Single Responsibility & Dependency Inversion (SRP / DIP):
 * Validates pagination/sorting criteria and orchestrates Kanban status transitions.
 */
export class ShipmentsService {
  constructor(private readonly repository: IShipmentsRepository) {}

  async listShipments(
    query: ListShipmentsQuery
  ): Promise<PaginatedShipmentsDTO> {
    const filter = this.normalizeFilter(query);
    const { rows, totalCount } = await this.repository.findPaginated(filter);

    return {
      data: rows,
      totalCount,
      totalPages: Math.max(1, Math.ceil(totalCount / filter.pageSize)),
    };
  }

  async transitionShipmentStatus(
    shipmentId: string,
    nextStatus: ShipmentStatus
  ): Promise<ShipmentEntity> {
    const existing = await this.repository.findById(shipmentId);
    if (!existing) {
      throw new EntityNotFoundError('Remessa', shipmentId);
    }

    const now = new Date().toISOString();
    const metadata = SHIPMENT_STATUS_METADATA[nextStatus];

    const updated = await this.repository.updateStatusWithTimelineEvent({
      shipmentId,
      nextStatus,
      alertNote: `Status atualizado para "${nextStatus}" via Quadro Kanban Operacional.`,
      estimatedDelivery: metadata.defaultDeliveryLabel,
      updatedAt: now,
      event: {
        shipmentId,
        stepId: metadata.defaultStepId,
        title: `Transição Kanban: ${existing.status} → ${nextStatus}`,
        description:
          'Status operacional alterado pela Torre de Controle NEXUS.',
        location:
          nextStatus === 'Entregue'
            ? `Doca de Destino • ${existing.destination}`
            : `Corredor Logístico • ${existing.origin}`,
        timestamp: now,
      },
    });

    if (!updated) {
      throw new EntityNotFoundError('Remessa', shipmentId);
    }

    return updated;
  }

  private normalizeFilter(
    query: ListShipmentsQuery
  ): NormalizedShipmentsFilter {
    const page = Number(query.page ?? DEFAULT_PAGE);
    const pageSize = Number(query.pageSize ?? DEFAULT_PAGE_SIZE);

    if (!Number.isInteger(page) || page < 1) {
      throw new InvalidPaginationError(
        'O parâmetro "page" deve ser um número inteiro maior ou igual a 1.'
      );
    }

    if (
      !Number.isInteger(pageSize) ||
      pageSize < 1 ||
      pageSize > MAX_PAGE_SIZE
    ) {
      throw new InvalidPaginationError(
        `O parâmetro "pageSize" deve estar entre 1 e ${MAX_PAGE_SIZE}.`
      );
    }

    const isKnownStatus =
      query.status &&
      query.status !== 'Todos' &&
      (SHIPMENT_STATUSES as readonly string[]).includes(query.status);

    const sortField: SortableShipmentColumn =
      query.sortField && VALID_SORT_COLUMNS.has(query.sortField)
        ? query.sortField
        : 'id';

    return {
      page,
      pageSize,
      status: isKnownStatus ? (query.status as ShipmentStatus) : undefined,
      search: query.search?.trim() || undefined,
      sortField,
      sortOrder: query.sortOrder === 'desc' ? 'desc' : 'asc',
    };
  }
}
