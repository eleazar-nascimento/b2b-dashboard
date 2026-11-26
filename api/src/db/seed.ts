import { sql } from 'drizzle-orm';
import {
  SHIPMENT_STATUSES,
  type ShipmentStatus,
} from '../shared/domain/shipment-status';
import { type AppDatabase, db } from './index';
import {
  type NewNotificationEntity,
  type NewShipmentEntity,
  notifications,
  shipments,
} from './schema';

const ORIGINS = [
  'São Paulo, SP',
  'Rio de Janeiro, RJ',
  'Belo Horizonte, MG',
  'Curitiba, PR',
  'Porto Alegre, RS',
] as const;

const DESTINATIONS = [
  'Manaus, AM',
  'Recife, PE',
  'Salvador, BA',
  'Fortaleza, CE',
  'Brasília, DF',
] as const;

const TOTAL_SEED_SHIPMENTS = 10000;
const BATCH_INSERT_SIZE = 500;

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9999) * 10000;
  return x - Math.floor(x);
}

function buildSeedShipments(): NewShipmentEntity[] {
  const nowIso = new Date().toISOString();
  const baseTime = Date.now();
  const dayMs = 86_400_000;

  return Array.from({ length: TOTAL_SEED_SHIPMENTS }, (_, index) => {
    const id = `SHP-${10000 + index}`;
    const r1 = seededRandom(index + 1);
    const r2 = seededRandom(index + 101);
    const r3 = seededRandom(index + 202);
    const r4 = seededRandom(index + 303);

    const dayOffset = index % 2 === 0 ? index % 30 : -(index % 60);
    const dateStr = new Date(baseTime + dayOffset * dayMs)
      .toISOString()
      .slice(0, 10);
    const trkDigits = Math.floor(100000000 + r1 * 899999999);

    let status: ShipmentStatus =
      SHIPMENT_STATUSES[Math.floor(r2 * SHIPMENT_STATUSES.length)];
    let origin: string = ORIGINS[Math.floor(r3 * ORIGINS.length)];
    let destination: string =
      DESTINATIONS[Math.floor(r4 * DESTINATIONS.length)];
    let alertNote: string | null = null;
    let estimatedDelivery = 'Amanhã, 14:00 - 18:00';

    if (id === 'SHP-10080') {
      status = 'Pendente';
      origin = 'São Paulo, SP';
      destination = 'Manaus, AM';
      estimatedDelivery = '26 Out, 09:00 - 13:00';
      alertNote =
        'Remessa recém-registrada no sistema e aguardando consolidação na doca.';
    } else if (id === 'SHP-10055') {
      status = 'Em Trânsito';
      origin = 'Curitiba, PR';
      destination = 'Salvador, BA';
      estimatedDelivery = 'Hoje, 18:00 - 21:00 (Reprogramado)';
      alertNote =
        'Atraso identificado devido a congestionamento severo na BR-116 (Km 412). Rota monitorada pela Torre de Controle.';
    } else if (id === 'SHP-10012') {
      status = 'Entregue';
      origin = 'São Paulo, SP';
      destination = 'Recife, PE';
      estimatedDelivery = 'Entregue — Comprovante digital assinado';
      alertNote =
        'Remessa entregue ao destinatário final em Recife com sucesso.';
    } else if (id === 'SHP-10004') {
      status = 'Em Trânsito';
      origin = 'Porto Alegre, RS';
      destination = 'Brasília, DF';
      estimatedDelivery = 'Hoje, 15:00 - 17:30';
      alertNote =
        'Veículo passou pelo posto de fiscalização estadual sem ocorrências.';
    }

    return {
      id,
      trackingNumber: `TRK${trkDigits}`,
      status,
      origin,
      destination,
      date: dateStr,
      value: Number((r1 * 5000 + 450).toFixed(2)),
      alertNote,
      estimatedDelivery,
      updatedAt: nowIso,
    };
  });
}

function buildSeedNotifications(
  rows: NewShipmentEntity[]
): NewNotificationEntity[] {
  const nowIso = new Date().toISOString();
  return [
    {
      shipmentId: 'SHP-10080',
      trackingNumber: rows[80]?.trackingNumber || 'TRK849201442',
      title: 'Nova remessa criada',
      message: 'A remessa SHP-10080 foi registrada com sucesso no sistema.',
      time: 'Há 5 min',
      read: false,
      type: 'info',
      routeHighlight: 'São Paulo, SP → Manaus, AM',
      createdAt: nowIso,
    },
    {
      shipmentId: 'SHP-10055',
      trackingNumber: rows[55]?.trackingNumber || 'TRK592018311',
      title: 'Atraso na rota identificado',
      message:
        'A remessa SHP-10055 sofreu um atraso devido a congestionamento severo na BR-116.',
      time: 'Há 2 horas',
      read: false,
      type: 'warning',
      routeHighlight: 'BR-116 • Curitiba, PR → Salvador, BA',
      createdAt: nowIso,
    },
    {
      shipmentId: 'SHP-10012',
      trackingNumber: rows[12]?.trackingNumber || 'TRK301948271',
      title: 'Remessa entregue',
      message:
        'A remessa SHP-10012 foi entregue ao destinatário final em Recife com sucesso.',
      time: 'Ontem',
      read: true,
      type: 'success',
      routeHighlight: 'São Paulo, SP → Recife, PE',
      createdAt: nowIso,
    },
    {
      shipmentId: 'SHP-10004',
      trackingNumber: rows[4]?.trackingNumber || 'TRK771920412',
      title: 'Passagem por Hub Logístico',
      message:
        'A remessa SHP-10004 concluiu transferência de manifesto rumo a Brasília, DF.',
      time: 'Há 2 dias',
      read: true,
      type: 'info',
      routeHighlight: 'Porto Alegre, RS → Brasília, DF',
      createdAt: nowIso,
    },
  ];
}

export async function ensureSqliteSeeded(
  database: AppDatabase = db
): Promise<void> {
  const existing = database
    .select({ count: sql<number>`count(*)` })
    .from(shipments)
    .get();

  if (Number(existing?.count ?? 0) > 0) {
    return;
  }

  const rows = buildSeedShipments();
  const initialNotifs = buildSeedNotifications(rows);

  database.transaction((tx) => {
    for (let i = 0; i < rows.length; i += BATCH_INSERT_SIZE) {
      tx.insert(shipments)
        .values(rows.slice(i, i + BATCH_INSERT_SIZE))
        .run();
    }
    tx.insert(notifications).values(initialNotifs).run();
  });
}
