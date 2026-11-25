# Diretrizes do Projeto: B2B Logistics Dashboard (`b2b-dashboard`)

## 1. Arquitetura e Estado
- **URL como Single Source of Truth**: Filtros, ordenação (`sortField`, `sortOrder`) e paginação (`page`, `pageSize`) devem sempre residir nos query parameters via `useSearchParams` (`react-router-dom`).
- **Server State com TanStack Query**: Todo fetch assíncrono deve utilizar `useQuery` com chaves determinísticas baseadas nos parâmetros ativos da URL e `placeholderData: (prev) => prev` para evitar flicker de layout.
- **Debounce em Buscas**: Inputs de texto que alteram parâmetros de busca na URL devem manter estado local para digitação fluida e aplicar debounce (`500ms`) antes de invocar `setSearchParams`.

## 2. Performance e UI
- **Virtualização Obrigatória em Listas Grandes**: Qualquer tabela ou listagem capaz de exibir mais de 50 registros deve utilizar `@tanstack/react-virtual` (`useVirtualizer`).
- **Estilização**: Utilize classes utilitárias do Tailwind CSS v4 mantendo a identidade visual do **NEXUS Logística** (background `#f4f7fc`, cartões `bg-white rounded-[32px]`, sombras suaves e destaque em `indigo-500`).

## 3. Qualidade e Linting
- Execute `npm run lint` (`oxlint`) e `npm run build` (`tsc -b && vite build`) para validar tipagem estrita e regras de lint antes de concluir alterações.
