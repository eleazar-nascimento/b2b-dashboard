---
topic: "Camada de Dados e API Mock: B2B Logistics Dashboard"
tags:
  - "proj-b2b-dashboard"
  - "proj-b2b-dashboard/data"
  - "api"
  - "mock-data"
sources:
  - "src/api/mockData.ts"
verified_by_reviewer: true
last_updated: "2026-11-24T21:33:00Z"
token_density:
  line_count: 93
  character_count: 3329
---

# Camada de Dados e API Mock (`src/api/mockData.ts`)

## TL;DR / Resumo
- **Propósito**: Simular um backend logístico B2B determinístico em memória com `10.000` registros (`mockShipments` gerados via `seededRandom`), latência realista (`300ms` a `600ms`) e endpoints para listagem paginada/ordenada, detalhes de rastreamento, KPIs e séries analíticas para gráficos.

## Contratos de Dados (TypeScript)

```typescript
export interface Shipment {
  id: string; // "SHP-10000" a "SHP-19999"
  trackingNumber: string; // "TRK..." determinístico por seed
  status: 'Pendente' | 'Em Trânsito' | 'Entregue' | 'Cancelado';
  origin: string; // SP, RJ, BH, Curitiba, Porto Alegre
  destination: string; // Manaus, Recife, Salvador, Fortaleza, Brasília
  date: string; // ISO Date (YYYY-MM-DD)
  value: number; // BRL entre 450.00 e 5450.00
  alertNote?: string;
  estimatedDelivery?: string;
}

export interface DashboardAnalyticsData {
  statusDistribution: {
    name: Shipment['status'];
    value: number;
    totalValue: number;
    color: string;
  }[];
  originPerformance: {
    hub: string;
    shortHub: string;
    shipments: number;
    delivered: number;
    inTransit: number;
    totalValue: number;
  }[];
  destinationPerformance: {
    hub: string;
    shortHub: string;
    shipments: number;
    totalValue: number;
  }[];
  monthlyTrend: {
    period: string;
    remessas: number;
    entregues: number;
    emTransito: number;
    receitaMilhares: number;
  }[];
}
```

## Endpoints Simulados

### 1. `fetchShipments(params: FetchShipmentsParams)`
Simula delay de `600ms` e executa:
1. **Filtro por Status**: Filtra quando `params.status !== 'Todos'`.
2. **Busca Textual (`search`)**: Case-insensitive em `id`, `trackingNumber`, `origin` ou `destination`.
3. **Ordenação (`sortField` & `sortOrder`)**: Compara strings via `localeCompare` e números via subtração, respeitando `'asc' | 'desc'` enviados pelo `SortingState` do TanStack Table.
4. **Paginação**: Retorna `{ data, totalCount, totalPages }`.

### 2. `fetchDashboardStats()`
Simula delay de `400ms` e retorna métricas globais: `totalShipments`, `totalValue`, `deliveredCount`, `inTransitCount`, `pendingCount`, `canceledCount`, `averageTicket` e `deliveryRate` (`%`).

### 3. `fetchDashboardAnalytics()`
Simula delay de `350ms` e agrega os 10.000 registros em quatro séries prontas para os gráficos do `AnalyticsDashboard.tsx`:
- `statusDistribution`: contagem, valor financeiro e cor semântica por status.
- `originPerformance` e `destinationPerformance`: métricas consolidadas por hub logístico.
- `monthlyTrend`: 8 janelas cronológicas com volume expedido, entregas, cargas em trânsito e receita em milhares de reais.

### 4. `fetchShipmentById(idOrTracking: string)`
Simula delay de `300ms` e monta o objeto `ShipmentDetails` completo com progresso (`progressPercentage`), etapas da `timeline`, `cargoItems` e dados de doca do destinatário (`recipient`).

## Relacionados
- [[_project]]
- [[architecture-and-state]]
- [[components-and-ui]]
