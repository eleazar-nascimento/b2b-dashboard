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
last_updated: "2026-10-17T09:56:00Z"
token_density:
  line_count: 50
  character_count: 2879
---

# B2B Logistics Dashboard (NEXUS Logística)

## TL;DR / Resumo Executivo
- **Propósito**: Dashboard corporativo analítico de logística B2B projetado para lidar com grandes volumes de remessas (`10.000+` registros) com alta fluidez de interface, URL state-driven e cache reativo.
- **Slug do Projeto**: `b2b-dashboard`
- **Status Canônico**: [[status]]

## Stack Tecnológica
| Camada | Tecnologia | Versão | Papel no Projeto |
| :--- | :--- | :--- | :--- |
| **Core UI** | React + TypeScript | `19.2.8` / `~6.0.2` | Interface declarativa e tipagem estrita |
| **Bundler** | Vite | `^8.3.0` | Build SPA otimizado e HMR instantâneo |
| **Server State** | TanStack React Query | `^5.104.0` | Cache assíncrono, paginação e sincronia |
| **Virtualização** | TanStack React Virtual | `^3.14.13` | Renderização em janela (`overscan: 10`) |
| **Roteamento** | React Router DOM | `^7.18.4` | Rotas SPA e `useSearchParams` (URL State) |
| **Estilização** | Tailwind CSS v4 | `^4.3.3` | Design system utilitário moderno |
| **Ícones & Datas** | Lucide React / date-fns | `^1.48.0` / `^4.4.0` | Iconografia limpa e manipulação temporal |
| **Linter** | Oxlint | `^1.81.0` | Análise estática ultrarrápida |

## Mapa da Base de Conhecimento (RAG)
- [[status]] — Estado atual verificado do projeto, funcionalidades entregues e roadmap.
- [[architecture-and-state]] — Decisões arquiteturais (SPA vs SSR, React Query vs Redux, URL como Single Source of Truth e Debounce).
- [[components-and-ui]] — Catálogo de componentes (`App`, `Dashboard`, `DataTable`, `NotificationModal`) e padrões de virtualização DOM.
- [[data-layer-and-api]] — Contratos de dados (`Shipment`, `FetchShipmentsParams`), simulação de latência e pipeline de filtro/ordenação/paginação.

## Estrutura de Diretórios do Código
- `src/App.tsx`: Shell principal da aplicação, barra de navegação `NEXUS Logística`, provedores (`QueryClientProvider`, `BrowserRouter`) e controle do modal de notificações.
- `src/components/Dashboard.tsx`: Visão principal com KPIs, filtros sincronizados à URL, busca com debounce (500ms) e exportação CSV.
- `src/components/DataTable.tsx`: Tabela virtualizada com `@tanstack/react-virtual`, cabeçalhos ordenáveis e controles de paginação.
- `src/components/NotificationModal.tsx`: Drawer/Popover de alertas operacionais com suporte a fechamento via tecla `Escape`.
- `src/api/mockData.ts`: Gerador determinístico/aleatório de 10.000 remessas e endpoints assíncronos simulados (`fetchShipments`, `fetchDashboardStats`, `fetchChartData`).
