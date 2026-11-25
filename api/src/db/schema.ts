import {
  index,
  integer,
  real,
  sqliteTable,
  text,
} from 'drizzle-orm/sqlite-core';
import {
  SHIPMENT_STATUSES,
  TIMELINE_STEPS,
} from '../shared/domain/shipment-status';

export const NOTIFICATION_TYPES = ['info', 'warning', 'success'] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const shipments = sqliteTable(
  'shipments',
  {
    id: text('id').primaryKey(),
    trackingNumber: text('tracking_number').notNull(),
    status: text('status', { enum: SHIPMENT_STATUSES }).notNull(),
    origin: text('origin').notNull(),
    destination: text('destination').notNull(),
    date: text('date').notNull(),
    value: real('value').notNull(),
    alertNote: text('alert_note'),
    estimatedDelivery: text('estimated_delivery'),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    index('idx_shipments_status').on(table.status),
    index('idx_shipments_origin').on(table.origin),
    index('idx_shipments_destination').on(table.destination),
    index('idx_shipments_tracking').on(table.trackingNumber),
  ]
);

export const shipmentEvents = sqliteTable(
  'shipment_events',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    shipmentId: text('shipment_id')
      .notNull()
      .references(() => shipments.id, { onDelete: 'cascade' }),
    stepId: text('step_id', { enum: TIMELINE_STEPS }).notNull(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    location: text('location').notNull(),
    timestamp: text('timestamp').notNull(),
  },
  (table) => [index('idx_shipment_events_shipment_id').on(table.shipmentId)]
);

export const notifications = sqliteTable('notifications', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  shipmentId: text('shipment_id').notNull(),
  trackingNumber: text('tracking_number').notNull(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  time: text('time').notNull(),
  read: integer('read', { mode: 'boolean' }).notNull().default(false),
  type: text('type', { enum: NOTIFICATION_TYPES }).notNull(),
  routeHighlight: text('route_highlight'),
  createdAt: text('created_at').notNull(),
});

export type ShipmentEntity = typeof shipments.$inferSelect;
export type NewShipmentEntity = typeof shipments.$inferInsert;
export type ShipmentEventEntity = typeof shipmentEvents.$inferSelect;
export type NewShipmentEventEntity = typeof shipmentEvents.$inferInsert;
export type NotificationEntity = typeof notifications.$inferSelect;
export type NewNotificationEntity = typeof notifications.$inferInsert;
