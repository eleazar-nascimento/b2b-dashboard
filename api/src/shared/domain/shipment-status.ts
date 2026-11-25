export const SHIPMENT_STATUSES = [
  'Pendente',
  'Em Trânsito',
  'Entregue',
  'Cancelado',
] as const;

export type ShipmentStatus = (typeof SHIPMENT_STATUSES)[number];

export const TIMELINE_STEPS = [
  'processing',
  'shipped',
  'in_transit',
  'delivered',
] as const;

export type TimelineStepId = (typeof TIMELINE_STEPS)[number];

export interface StatusTransitionMetadata {
  readonly colorHex: string;
  readonly defaultStepId: TimelineStepId;
  readonly defaultDeliveryLabel: string;
  readonly progressPercentage: number;
}

/**
 * Open/Closed Principle (OCP):
 * Status metadata and transition rules are declarative in a single map rather than
 * scattered across conditional chains in services.
 */
export const SHIPMENT_STATUS_METADATA: Record<
  ShipmentStatus,
  StatusTransitionMetadata
> = {
  Pendente: {
    colorHex: '#f59e0b',
    defaultStepId: 'processing',
    defaultDeliveryLabel: 'Aguardando consolidação e expedição na doca',
    progressPercentage: 25,
  },
  'Em Trânsito': {
    colorHex: '#6366f1',
    defaultStepId: 'in_transit',
    defaultDeliveryLabel: 'Em deslocamento — Monitorado pela Torre de Controle',
    progressPercentage: 75,
  },
  Entregue: {
    colorHex: '#10b981',
    defaultStepId: 'delivered',
    defaultDeliveryLabel: 'Entregue — Comprovante digital (POD) assinado',
    progressPercentage: 100,
  },
  Cancelado: {
    colorHex: '#f43f5e',
    defaultStepId: 'processing',
    defaultDeliveryLabel: 'Operação cancelada / retida na origem',
    progressPercentage: 15,
  },
};
