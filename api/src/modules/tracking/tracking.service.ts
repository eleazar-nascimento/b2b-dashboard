import type { ShipmentEntity } from '../../db/schema';
import { SHIPMENT_STATUS_METADATA } from '../../shared/domain/shipment-status';
import { EntityNotFoundError } from '../../shared/errors/domain-errors';
import type {
  ITrackingRepository,
  ShipmentCargoItemDTO,
  ShipmentDetailsDTO,
  ShipmentTimelineStepDTO,
} from './tracking.contract';

const PRIMARY_CARGO_VALUE_RATIO = 0.65;

export class TrackingService {
  constructor(private readonly repository: ITrackingRepository) {}

  async getShipmentDetails(identifier: string): Promise<ShipmentDetailsDTO> {
    const shipment =
      await this.repository.findByIdOrTrackingNumber(identifier);

    if (!shipment) {
      throw new EntityNotFoundError('Remessa', identifier);
    }

    const statusMeta = SHIPMENT_STATUS_METADATA[shipment.status];
    const isDelayed = shipment.id === 'SHP-10055';
    const currentStepId = statusMeta.defaultStepId;
    const progressPercentage = isDelayed ? 62 : statusMeta.progressPercentage;

    return {
      ...shipment,
      progressPercentage,
      currentStepId,
      lastUpdatedLabel: isDelayed
        ? 'Há 12 minutos (Telemetria BR-116)'
        : 'Há 5 minutos via Satélite NEXUS',
      timeline: this.buildStandardTimeline(shipment, currentStepId, isDelayed),
      cargoItems: this.buildCargoManifest(shipment),
      recipient: {
        company: `Polo Empresarial ${shipment.destination.split(',')[0]} S.A.`,
        contact: 'Gestão de Recebimento & Almoxarifado',
        street: 'Av. das Indústrias, 1450 — Galpão Logístico 04',
        dock: 'Doca 12 (Acesso Pesado)',
        cityState: shipment.destination,
        zipCode: '50030-230',
      },
    };
  }

  private buildStandardTimeline(
    shipment: ShipmentEntity,
    currentStepId: ShipmentDetailsDTO['currentStepId'],
    isDelayed: boolean
  ): ShipmentTimelineStepDTO[] {
    const isPending = shipment.status === 'Pendente';
    const isInTransit = shipment.status === 'Em Trânsito';
    const isDelivered = shipment.status === 'Entregue';

    return [
      {
        id: 'processing',
        title: 'Ordem Logística Confirmada',
        description:
          'Manifesto eletrônico (CT-e) emitido e carga conferida no armazém de origem.',
        timestamp: `${shipment.date} - 08:30`,
        location: `Centro de Distribuição • ${shipment.origin}`,
        completed: true,
        current: currentStepId === 'processing',
      },
      {
        id: 'shipped',
        title: 'Expedição Autorizada',
        description:
          'Carga lacrada e embarcada na frota rodoviária dedicada NEXUS.',
        timestamp: !isPending
          ? `${shipment.date} - 13:15`
          : 'Aguardando liberação de doca',
        location: `Terminal de Carga • ${shipment.origin}`,
        completed: !isPending,
        current: false,
      },
      {
        id: 'in_transit',
        title: isDelayed
          ? 'Em Trânsito (Alerta de Retenção na BR-116)'
          : 'Em Trânsito na Rodovia',
        description: isDelayed
          ? 'Congestionamento severo identificado na BR-116. Telemetria recalculando janela de chegada.'
          : `Transferência interestadual em andamento rumo a ${shipment.destination}.`,
        timestamp:
          isInTransit || isDelivered
            ? `${shipment.date} - 17:45`
            : 'Previsto após expedição',
        location: isDelayed
          ? 'Rodovia BR-116, Km 412'
          : `Corredor Logístico → ${shipment.destination}`,
        completed: isInTransit || isDelivered,
        current: currentStepId === 'in_transit',
        isWarning: isDelayed,
      },
      {
        id: 'delivered',
        title: 'Entregue no Destino Final',
        description:
          'Recebimento confirmado via assinatura digital e comprovante de entrega (POD).',
        timestamp: isDelivered
          ? `${shipment.date} - 16:20`
          : 'Estimado conforme SLA',
        location: `Doca de Recebimento • ${shipment.destination}`,
        completed: isDelivered,
        current: currentStepId === 'delivered',
      },
    ];
  }

  private buildCargoManifest(shipment: ShipmentEntity): ShipmentCargoItemDTO[] {
    const primaryValue = Number(
      (shipment.value * PRIMARY_CARGO_VALUE_RATIO).toFixed(2)
    );
    const secondaryValue = Number((shipment.value - primaryValue).toFixed(2));
    const codeSuffix = shipment.id.slice(4);

    return [
      {
        id: `${shipment.id}-ITM-1`,
        name: 'Palete Industrial Modulado — Série A',
        sku: `NX-${codeSuffix}-A`,
        quantity: 2,
        weightKg: 140,
        unitPrice: Number((primaryValue / 2).toFixed(2)),
      },
      {
        id: `${shipment.id}-ITM-2`,
        name: 'Unidade de Suprimentos Corporativos B2B',
        sku: `NX-${codeSuffix}-B`,
        quantity: 1,
        weightKg: 65,
        unitPrice: secondaryValue,
      },
    ];
  }
}
