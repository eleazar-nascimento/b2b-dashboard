---
topic: "Arquitetura, TanStack Table e Estratégia de Backend: B2B Logistics Dashboard"
tags:
  - "proj-b2b-dashboard"
  - "proj-b2b-dashboard/architecture"
  - "architecture"
  - "react-query"
  - "tanstack-table"
sources:
  - "README.md"
  - "src/App.tsx"
  - "src/components/DataTable.tsx"
  - "src/components/Dashboard.tsx"
  - "src/components/AnalyticsDashboard.tsx"
verified_by_reviewer: true
last_updated: "2026-11-24T21:33:00Z"
token_density:
  line_count: 57
  character_count: 3885
---

# Arquitetura, TanStack Table e Estratégia de Backend

## TL;DR / Resumo
- **Frontend**: SPA modular em Vite + React 19 dividida em `/dashboard` (Analytics & Recharts), `/remessas` (Tabela Virtualizada com TanStack Table v9) e `/rastreio/:shipmentId` (Timeline & Telemetria).
- **Estado**: TanStack Query v5 para cache assíncrono + `useSearchParams` como Single Source of Truth para filtros, paginação e `SortingState`.

## Decisões Arquiteturais no Frontend

### 1. Tabela Headless Desacoplada com `@tanstack/react-table` v9
- **Decisão**: O componente `DataTable<TData extends RowData>` utiliza a arquitetura modular do TanStack Table v9 (`tableFeatures({ rowSortingFeature, sortedRowModel: createSortedRowModel(), sortFns })` + `useTable`).
- **Desacoplamento**:
  - O `DataTable` não conhece `Shipment` nem rotas; recebe `columns: DataTableColumnDef<TData>[]`, `data: TData[]`, `onRowClick?: (row: TData) => void` e `getRowId`.
  - Suporta **ordenação controlada/server-side** (`sorting`, `onSortingChange`, `manualSorting: true`) sincronizada com a URL no `Dashboard.tsx`, bem como **ordenação local automática** (`manualSorting: false`) quando reutilizado em outras listagens.
  - A virtualização (`@tanstack/react-virtual`) opera sobre `table.getRowModel().rows`, e as células são renderizadas com `<table.FlexRender cell={cell} />`.

### 2. Separação entre Módulo Analítico (`/dashboard`) e Operacional (`/remessas`)
- **Racional**: Gestores executivos precisam de agregações visuais rápidas (`AreaChart`, `PieChart`, `BarChart`) sem carregar a grade de 10.000 linhas inicialmente, enquanto operadores logísticos utilizam `/remessas` (tabela e futuro Kanban) com filtros persistidos na URL.
- **Interoperabilidade**: Clicar em uma fatia/legenda de status no `AnalyticsDashboard` ou acessar `/dashboard?search=...` direciona imediatamente para `/remessas` preservando os query params.

## Recomendação de Backend: Bun + Drizzle (Monólito Modular) vs. Microsserviços NestJS

Para evoluir os módulos de **Dashboard Analítico**, **Remessas (Tabela + Kanban)** e **Torre de Rastreio**:

| Critério | **Bun + Hono/Elysia + Drizzle ORM (Monólito Modular)** *(Recomendado)* | **Microsserviços em NestJS (1 por módulo)** |
| :--- | :--- | :--- |
| **Performance & Latência** | Altíssima: startup em milissegundos, SQL próximo do metal via Drizzle para agregações do Dashboard e queries paginadas. | Overhead de serialização HTTP/gRPC entre serviços (ex: Dashboard consultando serviço de Remessas). |
| **Tipagem End-to-End** | Compartilhamento direto dos tipos inferidos do Drizzle (`InferSelectModel`) e RPC com o frontend React + TanStack Table. | Exige geração/sincronia de contratos DTO/OpenAPI/Proto entre múltiplos repositórios ou pacotes. |
| **Consistência (Tabela ↔ Kanban)** | Transação ACID única ao mover um card no Kanban (`status` + histórico na timeline de rastreio + invalidação de métricas). | Exige mensageria (Kafka/RabbitMQ) e consistência eventual entre o serviço de Remessas e o de Dashboard. |
| **Evolução Futura** | Módulos isolados por pasta (`modules/analytics`, `modules/shipments`, `modules/tracking`) podem ser extraídos para microsserviços depois, se necessário. | Complexidade operacional prematura (múltiplos deploys, bancos separados, tracing distribuído). |

## Relacionados
- [[_project]]
- [[status]]
- [[components-and-ui]]
- [[data-layer-and-api]]
