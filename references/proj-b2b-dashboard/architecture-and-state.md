---
topic: "Arquitetura e Gestão de Estado: B2B Logistics Dashboard"
tags:
  - "proj-b2b-dashboard"
  - "proj-b2b-dashboard/architecture"
  - "architecture"
  - "react-query"
sources:
  - "README.md"
  - "src/App.tsx"
  - "src/components/Dashboard.tsx"
verified_by_reviewer: true
last_updated: "2026-10-17T09:56:00Z"
token_density:
  line_count: 60
  character_count: 2795
---

# Arquitetura e Gestão de Estado

## TL;DR / Resumo
- **Objetivo**: Garantir fluidez de UI ao manipular milhares de registros logísticos, mantendo links 100% compartilháveis entre gestores e eliminando estados globais desnecessários.
- **Pilares**: Vite SPA + TanStack Query (Server State) + React Router Search Params (URL State) + TanStack Virtual (DOM Virtualization).

## Decisões Arquiteturais (Trade-offs)

### 1. Vite (SPA) vs. Next.js (SSR/SSG)
- **Decisão**: Adoção de SPA pura com Vite (`vite.config.ts`) e redirecionamento de `/` para `/dashboard`.
- **Racional**: Dashboards B2B operam em ambiente autenticado sem necessidade de indexação SEO pública. A abordagem SPA oferece transições instantâneas, bundle enxuto e hospedagem estática simples (configurada em `vercel.json` com rewrite para `/index.html`).

### 2. TanStack Query vs. Redux / Zustand
- **Decisão**: Uso do `@tanstack/react-query` configurado em `src/App.tsx` com `staleTime: 60000` (1 minuto) e `refetchOnWindowFocus: false`.
- **Racional**: Os dados de remessas e estatísticas representam estado assíncrono do servidor. O React Query gerencia cache por chave composta (`['shipments', { page, pageSize, statusFilter, searchQuery, sortField, sortOrder }]`) e mantém os dados anteriores na tela durante novas buscas via `placeholderData: (prev) => prev`.

### 3. URL como Single Source of Truth (`useSearchParams`)
- **Decisão**: Todos os parâmetros de filtro, ordenação e paginação residem na query string da URL em `src/components/Dashboard.tsx`.
- **Benefício**: Qualquer visão filtrada (ex: `?status=Em+Tr%C3%A2nsito&sortField=value&sortOrder=desc`) pode ser compartilhada via link ou recarregada no navegador sem perda de contexto.

## Padrão de Debounce na Busca Textual
Para evitar que cada tecla pressionada no campo de busca dispare uma mutação na URL e uma nova chamada à API:
```tsx
const [searchInput, setSearchInput] = useState(searchQuery);

useEffect(() => {
  const handler = setTimeout(() => {
    if (searchInput !== searchQuery) {
      updateParams({ search: searchInput, page: '1' });
    }
  }, 500);
  return () => clearTimeout(handler);
}, [searchInput]);
```
- O input controla `searchInput` localmente para resposta visual imediata.
- Após `500ms` sem digitação, `updateParams` sincroniza `search` na URL e reseta `page` para `'1'`.

## Relacionados
- [[_project]]
- [[components-and-ui]]
- [[data-layer-and-api]]
