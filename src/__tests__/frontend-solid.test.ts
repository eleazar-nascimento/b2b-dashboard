import { describe, expect, it } from 'bun:test';
import { HybridLogisticsGateway } from '../services/hybridLogisticsGateway';
import type { IHttpClient } from '../services/httpClient';
import type { ILogisticsGateway } from '../domain/logistics.contracts';
import {
  formatCurrencyBRL,
  SHIPMENT_STATUS_BADGE_STYLES,
  SHIPMENT_STATUS_COLORS,
} from '../domain/shipment.types';

class MockOfflineHttpClient implements IHttpClient {
  async requestJson<T>(): Promise<T | null> {
    return null;
  }
}

class FakeFallbackGateway implements ILogisticsGateway {
  public lastUpdatedStatus: { id: string; status: string } | null = null;

  async getStats() {
    return {
      totalShipments: 10000,
      totalValue: 25000000,
      deliveredCount: 2500,
      inTransitCount: 2500,
      pendingCount: 2500,
      canceledCount: 2500,
      averageTicket: 2500,
      deliveryRate: 25,
    };
  }

  async getCharts() {
    return {
      statusDistribution: [],
      originPerformance: [],
      destinationPerformance: [],
      monthlyTrend: [],
    };
  }

  async listShipments() {
    return {
      data: [],
      totalCount: 0,
      totalPages: 1,
    };
  }

  async updateStatus(
    shipmentId: string,
    newStatus: 'Pendente' | 'Em Trânsito' | 'Entregue' | 'Cancelado'
  ) {
    this.lastUpdatedStatus = { id: shipmentId, status: newStatus };
    return {
      id: shipmentId,
      trackingNumber: 'TRK123456',
      status: newStatus,
      origin: 'São Paulo, SP',
      destination: 'Manaus, AM',
      date: '2026-11-24',
      value: 1500,
    };
  }

  async getShipmentById() {
    return null;
  }

  async listNotifications() {
    return [];
  }

  async markAsRead() {
    return null;
  }

  async markAllAsRead() {
    return { success: true };
  }
}

describe('Frontend SOLID Architecture (Domain & Hybrid Logistics Gateway)', () => {
  it('delegates to fallback gateway when remote HTTP client returns null (Smart Fallback)', async () => {
    const fallback = new FakeFallbackGateway();
    const gateway = new HybridLogisticsGateway(
      new MockOfflineHttpClient(),
      fallback
    );

    const stats = await gateway.getStats();
    expect(stats.totalShipments).toBe(10000);
    expect(stats.deliveryRate).toBe(25);

    const updated = await gateway.updateStatus('SHP-10080', 'Entregue');
    expect(updated?.status).toBe('Entregue');
    expect(fallback.lastUpdatedStatus).toEqual({
      id: 'SHP-10080',
      status: 'Entregue',
    });
  });

  it('provides declarative status colors, badges, and currency formatting (OCP)', () => {
    expect(SHIPMENT_STATUS_COLORS.Entregue).toBe('#10b981');
    expect(SHIPMENT_STATUS_BADGE_STYLES['Em Trânsito']).toContain('bg-blue-50');
    expect(formatCurrencyBRL(1500, 0)).toContain('1.500');
  });
});
