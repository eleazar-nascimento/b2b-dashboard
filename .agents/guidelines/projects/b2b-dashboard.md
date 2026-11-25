# Diretrizes do Projeto: B2B Logistics Dashboard (`b2b-dashboard`)

## 1. Arquitetura Modular e Estado
- **Rotas e Módulos**:
  - `/dashboard` (`AnalyticsDashboard.tsx`): Módulo executivo de métricas e gráficos (`Recharts`).
  - `/remessas` (`Dashboard.tsx`): Módulo operacional de listagem (e futuro Kanban) de remessas.
  - `/rastreio/:shipmentId` (`ShipmentTrackingPage.tsx`): Torre de rastreio e telemetria individual.
- **URL como Single Source of Truth**: Filtros, ordenação (`sortField`, `sortOrder`) e paginação (`page`, `pageSize`) em `/remessas` devem sempre residir nos query parameters via `useSearchParams` (`react-router-dom`).
- **Server State com TanStack Query**: Todo fetch assíncrono deve utilizar `useQuery` com chaves determinísticas e `placeholderData: (prev) => prev`.
- **Debounce em Buscas**: Inputs de texto que alteram parâmetros de busca na URL devem manter estado local para digitação fluida e aplicar debounce (`500ms`) antes de invocar `setSearchParams`.

## 2. Tabelas, Virtualização e UI
- **TanStack Table Desacoplado**: Listagens tabulares devem utilizar o componente genérico `DataTable<TData>` (`src/components/DataTable.tsx`) baseado em `@tanstack/react-table` v9 (`useTable`, `rowSortingFeature`) + `@tanstack/react-virtual` (`useVirtualizer`), declarando colunas via `createColumnHelper<DataTableFeatures, TData>()`.
- **Estilização**: Utilize classes utilitárias do Tailwind CSS v4 mantendo a identidade visual do **NEXUS Logística** (background `#f4f7fc`, cartões `bg-white rounded-[32px]`, sombras suaves e destaque em `indigo-500`).

## 3. Qualidade e Manutenção do Vault RAG
- Execute `npm run lint` (`oxlint`) e `npm run build` (`tsc -b && vite build`) para validar tipagem estrita e regras de lint antes de concluir alterações.
- Quando solicitado atualizar o Obsidian RAG, execute `obsidian-rag-fix-density`, `obsidian-rag-validate` e `obsidian-rag-index`.
