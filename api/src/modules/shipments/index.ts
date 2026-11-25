import { Elysia, t } from 'elysia';
import { db } from '../../db';
import type { SortableShipmentColumn } from './shipments.contract';
import { SqliteShipmentsRepository } from './shipments.repository';
import { ShipmentsService } from './shipments.service';

export function createShipmentsController(service: ShipmentsService) {
  return new Elysia({ prefix: '/api/shipments' })
    .get(
      '/',
      ({ query }) =>
        service.listShipments({
          page: query.page ? Number(query.page) : undefined,
          pageSize: query.pageSize ? Number(query.pageSize) : undefined,
          status: query.status,
          search: query.search,
          sortField: query.sortField as SortableShipmentColumn | undefined,
          sortOrder: query.sortOrder === 'desc' ? 'desc' : 'asc',
        }),
      {
        query: t.Object({
          page: t.Optional(t.String()),
          pageSize: t.Optional(t.String()),
          status: t.Optional(t.String()),
          search: t.Optional(t.String()),
          sortField: t.Optional(t.String()),
          sortOrder: t.Optional(t.String()),
        }),
      }
    )
    .patch(
      '/:id/status',
      async ({ params, body }) => {
        const shipment = await service.transitionShipmentStatus(
          params.id,
          body.status
        );
        return {
          success: true,
          shipment,
        };
      },
      {
        body: t.Object({
          status: t.Union([
            t.Literal('Pendente'),
            t.Literal('Em Trânsito'),
            t.Literal('Entregue'),
            t.Literal('Cancelado'),
          ]),
        }),
      }
    );
}

// Composition Root for the Shipments Module
const shipmentsRepository = new SqliteShipmentsRepository(db);
const shipmentsService = new ShipmentsService(shipmentsRepository);

export const shipmentsModule = createShipmentsController(shipmentsService);
