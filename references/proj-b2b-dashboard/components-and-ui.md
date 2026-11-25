---
topic: "Componentes e Virtualização de UI: B2B Logistics Dashboard"
tags:
  - "proj-b2b-dashboard"
  - "proj-b2b-dashboard/frontend"
  - "components"
  - "virtualization"
sources:
  - "src/App.tsx"
  - "src/components/Dashboard.tsx"
  - "src/components/DataTable.tsx"
  - "src/components/NotificationModal.tsx"
verified_by_reviewer: true
last_updated: "2026-10-17T09:56:00Z"
token_density:
  line_count: 60
  character_count: 3006
---

# Componentes e Virtualização de UI

## TL;DR / Resumo
- **Arquitetura de Componentes**: Quatro módulos principais (`App`, `Dashboard`, `DataTable`, `NotificationModal`) estilizados com Tailwind CSS v4 em estética corporativa clean (`#f4f7fc`, cards arredondados `rounded-[32px]` e acentos em `indigo-500`).

## Catálogo de Componentes

### 1. `App.tsx` (Layout & Providers)
- Configura `QueryClientProvider` e `BrowserRouter`.
- Renderiza a barra superior com a marca **NEXUS Logística**, perfil do usuário (*João Silva*) e botão de abertura do modal de notificações (`isNotificationsOpen`).
- Define as rotas `/` (redireciona para `/dashboard`) e `/dashboard`.

### 2. `Dashboard.tsx` (Container Operacional)
- **Sidebar de Acesso Rápido**: Botões verticais para resetar filtros (*BASE*), filtrar remessas *EM TRÂNSITO* e focar diretamente no campo de *BUSCA* (`#search-input`).
- **Cards de KPI**: Exibe Total de Remessas, volume Em Trânsito (com cálculo de `% ativos`) e Valor Total em Reais (`BRL`).
- **Barra de Controles**: Input de busca textual com debounce, seletor de status (`Todos`, `Pendente`, `Em Trânsito`, `Entregue`, `Cancelado`) e botão **Exportar CSV** que gera um Data URI (`relatorio_logistica.csv`) com os registros da página atual.

### 3. `DataTable.tsx` (Tabela Virtualizada)
- Utiliza `useVirtualizer` do `@tanstack/react-virtual` acoplado ao container de scroll `parentRef`:
```tsx
const rowVirtualizer = useVirtualizer({
  count: data.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 56,
  overscan: 10,
});
```
- **Posicionamento Absoluto**: O `<tbody>` recebe a altura total calculada por `rowVirtualizer.getTotalSize()`, enquanto cada `<tr>` visível é posicionada via `transform: translateY(${virtualRow.start}px)`.
- **Grid Alinhado**: Cabeçalho (`<thead>` sticky) e linhas (`<tr>`) compartilham a mesma classe `grid-cols-[140px_160px_140px_minmax(200px,1fr)_minmax(200px,1fr)_140px]` para manter alinhamento tabular mesmo com `display: block` no `<tbody>`.
- **Paginação & Tamanho de Página**: Permite alternar entre `20`, `50`, `100`, `200` e `500` itens por página.

### 4. `NotificationModal.tsx` (Alertas do Sistema)
- Renderiza um painel flutuante no canto superior direito com backdrop suavizado (`backdrop-blur-[2px]`).
- Escuta o evento global `keydown` para fechar automaticamente ao pressionar `Escape`.
- Exibe alertas categorizados por tipo (`info`, `warning`, `success`) com indicadores visuais de leitura.

## Relacionados
- [[_project]]
- [[architecture-and-state]]
- [[data-layer-and-api]]
