---
topic: "Catálogo de Componentes e Virtualização: B2B Logistics Dashboard"
tags:
  - "proj-b2b-dashboard"
  - "proj-b2b-dashboard/frontend"
  - "components"
  - "virtualization"
  - "recharts"
sources:
  - "src/App.tsx"
  - "src/components/Sidebar.tsx"
  - "src/components/AnalyticsDashboard.tsx"
  - "src/components/Dashboard.tsx"
  - "src/components/DataTable.tsx"
  - "src/components/ShipmentTrackingPage.tsx"
  - "src/components/NotificationModal.tsx"
verified_by_reviewer: true
last_updated: "2026-11-24T21:33:00Z"
token_density:
  line_count: 66
  character_count: 3930
---

# Componentes, Gráficos e Virtualização de UI

## TL;DR / Resumo
- **Arquitetura de UI**: Sete componentes modulares estilizados com Tailwind CSS v4 (`#f4f7fc`, containers `rounded-[32px]` e destaques `indigo-500`), divididos entre shell de navegação (`App`, `Sidebar`, `NotificationModal`), módulo analítico (`AnalyticsDashboard`), módulo operacional de remessas (`Dashboard` + `DataTable`) e rastreamento detalhado (`ShipmentTrackingPage`).

## Catálogo de Componentes

### 1. `App.tsx` & `Sidebar.tsx` (Layout & Navegação Lateral)
- `App.tsx` gerencia `QueryClientProvider`, `BrowserRouter`, estado global das notificações (`unreadCount`, `handleMarkRead`, `handleMarkAllRead`) e o layout de duas colunas (`Sidebar` + `<main>`).
- `Sidebar.tsx` provê navegação lateral responsiva entre:
  - `/dashboard` (*Dashboard — Métricas & Gráficos*)
  - `/remessas` (*Remessas — Tabela Virtualizada*)
  - `/remessas?status=Em+Tr%C3%A2nsito` (*Em Trânsito — Monitoramento Ativo*)
  - `/rastreio/SHP-10055` (*Torre de Rastreio — Telemetria & SLA*)
  - Inclui card informativo do roadmap para o **Modo Kanban**.

### 2. `AnalyticsDashboard.tsx` (Módulo Analítico `/dashboard`)
- Consome `fetchDashboardStats` e `fetchDashboardAnalytics` via `@tanstack/react-query`.
- Renderiza 4 KPIs executivos e 3 gráficos responsivos do `recharts`:
  - **`AreaChart`**: Evolução temporal comparando total de remessas expedidas e entregas concluídas.
  - **`PieChart` (Donut)**: Distribuição por status (`Entregue`, `Em Trânsito`, `Pendente`, `Cancelado`) com botões interativos que filtram `/remessas?status=...`.
  - **`BarChart`**: Volume expedido, entregue e em trânsito agrupado pelos 5 hubs de origem.
- Exibe feed lateral de **Monitoramento Prioritário** conectado a `/rastreio/:shipmentId`.

### 3. `DataTable.tsx` (Tabela Genérica Headless + Virtualizada)
- Componente genérico `DataTable<TData extends RowData>` construído sobre `@tanstack/react-table` v9 (`useTable`, `rowSortingFeature`, `createSortedRowModel`, `sortFns`) e `@tanstack/react-virtual` (`useVirtualizer`).
- **Props Principais**: `data`, `columns`, `sorting`, `onSortingChange`, `manualSorting`, `enableSortingRemoval`, `getRowId`, `onRowClick`, `gridColsClass` e props opcionais de paginação.
- Renderiza cabeçalhos ordenáveis com atributo `aria-sort` e ícone animado (`ArrowUpDown` / `ArrowUp` com rotação de 180° para `desc`).

### 4. `Dashboard.tsx` (Módulo Operacional de Remessas `/remessas`)
- Define as colunas de `Shipment` usando `createColumnHelper<DataTableFeatures, Shipment>()`.
- Converte `sortField` e `sortOrder` da URL (`useSearchParams`) para `SortingState` do TanStack Table e sincroniza cliques de ordenação de volta para a query string.
- Inclui busca textual com debounce de `500ms`, filtro de status e exportação para `relatorio_logistica.csv`.

### 5. `ShipmentTrackingPage.tsx` & `NotificationModal.tsx`
- `ShipmentTrackingPage.tsx` (`/rastreio/:shipmentId`): Exibe progresso da remessa, simulador interativo de etapas (`processing`, `shipped`, `in_transit`, `delivered`), timeline vertical, switches de alerta (SMS, WhatsApp, E-mail, Push) e manifesto de volumes/SKUs.
- `NotificationModal.tsx`: Drawer de alertas com marcação de leitura e deep-link para `/rastreio/:shipmentId`.

## Relacionados
- [[_project]]
- [[architecture-and-state]]
- [[data-layer-and-api]]
