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
last_updated: "2026-10-17T09:56:00Z"
token_density:
  line_count: 71
  character_count: 2566
---

# Camada de Dados e API Mock (`src/api/mockData.ts`)

## TL;DR / Resumo
- **Propósito**: Simular um backend logístico de grande porte em memória com `10.000` registros de remessas (`mockShipments`), latência de rede realista (`400ms` a `600ms`) e processamento server-side de filtros, busca, ordenação e paginação.

## Contratos de Dados (TypeScript)

```typescript
export interface Shipment {
  id: string; // Ex: "SHP-10000" a "SHP-19999"
  trackingNumber: string; // Ex: "TRK123456789"
  status: 'Pendente' | 'Em Trânsito' | 'Entregue' | 'Cancelado';
  origin: string; // SP, RJ, BH, Curitiba, Porto Alegre
  destination: string; // Manaus, Recife, Salvador, Fortaleza, Brasília
  date: string; // ISO Date (YYYY-MM-DD)
  value: number; // Valor em BRL entre 100.00 e 5100.00
}

export interface FetchShipmentsParams {
  page: number;
  pageSize: number;
  status?: string;
  search?: string;
  sortField?: keyof Shipment | '';
  sortOrder?: 'asc' | 'desc';
}
```

## Endpoints Simulados

### 1. `fetchShipments(params: FetchShipmentsParams)`
Simula delay de rede de `600ms` e executa o pipeline na seguinte ordem:
1. **Filtro por Status**: Se `params.status` for diferente de `'Todos'`, filtra por igualdade exata.
2. **Busca Textual (`search`)**: Case-insensitive (`toLowerCase()`) verificando correspondência parcial em `trackingNumber`, `origin` ou `destination`.
3. **Ordenação (`sortField` & `sortOrder`)**:
   - Campos `string`: utiliza `localeCompare`.
   - Campos `number` (`value`): utiliza subtração direta (`fieldA - fieldB`).
   - Aplica inversão caso `sortOrder === 'desc'`.
4. **Paginação**: Calcula `start = (page - 1) * pageSize` e retorna `{ data, totalCount, totalPages }`.

### 2. `fetchDashboardStats()`
Simula delay de `400ms` e agrega sobre os `10.000` registros:
- `totalShipments`: total de itens (`10000`).
- `totalValue`: somatório de `value` via `reduce`.
- `deliveredCount`: total com status `'Entregue'`.
- `inTransitCount`: total com status `'Em Trânsito'`.

### 3. `fetchChartData()`
Simula delay de `400ms` e retorna a contagem agrupada por cada um dos 4 status (`{ name, value }[]`), pronta para consumo por gráficos do `recharts`.

## Relacionados
- [[_project]]
- [[architecture-and-state]]
- [[components-and-ui]]
