---
topic: "B2B Logistics Dashboard (NEXUS) - Visão Geral do Projeto"
tags:
  - "meta/project"
  - "proj-b2b-dashboard"
  - "proj-b2b-dashboard/overview"
sources:
  - "package.json"
  - "README.md"
  - "src/App.tsx"
status_note: "status"
verified_by_reviewer: true
last_updated: "2026-11-24T21:33:00Z"
token_density:
  line_count: 55
  character_count: 3780
---

# B2B Logistics Dashboard (NEXUS Logística)

## TL;DR / Resumo Executivo
- **Propósito**: Plataforma corporativa analítica e operacional de logística B2B projetada para gerenciar `10.000+` remessas com navegação modular (`/dashboard`, `/remessas`, `/rastreio/:shipmentId`), gráficos executivos, tabela genérica virtualizada e URL state-driven.
- **Slug do Projeto**: `b2b-dashboard`
- **Status Canônico**: [[status]]

## Stack Tecnológica
| Camada | Tecnologia | Versão | Papel no Projeto |
| :--- | :--- | :--- | :--- |
| **Core UI** | React + TypeScript | `19.2.8` / `~6.0.2` | Interface declarativa e tipagem estrita |
| **Bundler** | Vite | `^8.3.0` | Build SPA otimizado e HMR instantâneo |
| **Server State** | TanStack React Query | `^5.104.0` | Cache assíncrono, paginação e sincronia |
| **Table Engine** | TanStack React Table | `^9.3.1` | Headless table genérica (`useTable`, `rowSortingFeature`) |
| **Virtualização** | TanStack React Virtual | `^3.14.13` | Renderização em janela (`overscan: 10`) |
| **Gráficos** | Recharts | `^3.10.1` | Visualização analítica (`AreaChart`, `PieChart`, `BarChart`) |
| **Roteamento** | React Router DOM | `^7.18.4` | Rotas SPA modulares e `useSearchParams` |
| **Estilização** | Tailwind CSS v4 | `^4.3.3` | Design system utilitário moderno |
| **Ícones & Datas** | Lucide React / date-fns | `^1.48.0` / `^4.4.0` | Iconografia limpa e manipulação temporal |
| **Linter** | Oxlint | `^1.81.0` | Análise estática ultrarrápida |

## Mapa da Base de Conhecimento (RAG)
- [[status]] — Estado atual verificado do projeto, módulos entregues e roadmap (Kanban & Backend).
- [[architecture-and-state]] — Decisões arquiteturais (SPA, React Query, TanStack Table v9, URL State, Debounce e estratégia Backend Bun + Drizzle vs NestJS).
- [[components-and-ui]] — Catálogo de componentes (`App`, `Sidebar`, `AnalyticsDashboard`, `Dashboard`, `DataTable`, `ShipmentTrackingPage`, `NotificationModal`).
- [[data-layer-and-api]] — Contratos de dados (`Shipment`, `ShipmentDetails`, `DashboardAnalyticsData`) e endpoints simulados.

## Estrutura de Diretórios do Código
- `src/App.tsx`: Shell principal da aplicação, barra superior `NEXUS Logística`, layout com menu lateral (`Sidebar`) e roteamento modular.
- `src/components/Sidebar.tsx`: Menu de navegação lateral responsivo com links para Dashboard Analítico, Remessas, Monitoramento Em Trânsito e Torre de Rastreio.
- `src/components/AnalyticsDashboard.tsx`: Módulo `/dashboard` com KPIs executivos e gráficos `Recharts` (Tendência de Volume, Donut de Status com drill-down e Desempenho por Hub).
- `src/components/Dashboard.tsx`: Módulo operacional `/remessas` com filtros sincronizados à URL, busca com debounce (500ms), exportação CSV e definição declarativa de colunas.
- `src/components/DataTable.tsx`: Componente genérico e reutilizável (`DataTable<TData>`) integrando `@tanstack/react-table` v9 e `@tanstack/react-virtual`.
- `src/components/ShipmentTrackingPage.tsx`: Módulo `/rastreio/:shipmentId` com linha do tempo interativa, simulador de etapas, alertas multicanal e manifesto de carga.
- `src/components/NotificationModal.tsx`: Central de notificações interativa com marcação de leitura individual/em lote e navegação direta para o rastreio.
- `src/api/mockData.ts`: Base determinística de 10.000 remessas e endpoints simulados (`fetchShipments`, `fetchShipmentById`, `fetchDashboardStats`, `fetchDashboardAnalytics`).
