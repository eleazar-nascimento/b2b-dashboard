import { useRef, useState } from 'react';
import {
  createSortedRowModel,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type ColumnDef,
  type OnChangeFn,
  type RowData,
  type SortingState,
  type Updater,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ChevronDown,
} from 'lucide-react';

export interface DataTableColumnMeta {
  align?: 'left' | 'center' | 'right';
  headerClassName?: string;
  cellClassName?: string;
  skeletonClassName?: string;
}

const dataTableFeatures = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
  columnMeta: {} as DataTableColumnMeta,
});

export type DataTableFeatures = typeof dataTableFeatures;

export type DataTableColumnDef<
  TData extends RowData,
  TValue = any,
> = ColumnDef<DataTableFeatures, TData, TValue>;

export interface DataTableProps<TData extends RowData> {
  data: TData[];
  columns: DataTableColumnDef<TData, any>[];
  isLoading?: boolean;
  /**
   * Optional controlled sorting state (`Array<{ id: string; desc: boolean }>`).
   * When omitted, DataTable manages its own sorting state internally.
   */
  sorting?: SortingState;
  /**
   * Callback fired when sorting state changes.
   */
  onSortingChange?: OnChangeFn<SortingState>;
  /**
   * Initial sorting state when using uncontrolled sorting.
   */
  initialSorting?: SortingState;
  /**
   * Set to `true` when sorting is performed externally (e.g. server-side / API).
   * When `false` (default), TanStack Table sorts rows client-side using `createSortedRowModel()`.
   */
  manualSorting?: boolean;
  /**
   * Whether clicking a sorted column cycles through `asc -> desc -> unsorted` (`true`)
   * or toggles strictly between `asc <-> desc` (`false`). Defaults to `true`.
   */
  enableSortingRemoval?: boolean;
  /**
   * Whether multi-column sorting (Shift + click) is enabled. Defaults to `false`.
   */
  enableMultiSort?: boolean;
  /**
   * Custom row ID extractor.
   */
  getRowId?: (originalRow: TData, index: number) => string;
  /**
   * Optional callback when a row is clicked.
   */
  onRowClick?: (row: TData) => void;
  /**
   * Custom CSS grid template class applied to `<tr>` elements in header and body.
   */
  gridColsClass?: string;
  /**
   * Estimated row height in pixels for `@tanstack/react-virtual`. Defaults to `56`.
   */
  rowEstimateSize?: number;
  /**
   * Message displayed when `data` is empty and not loading.
   */
  emptyMessage?: string;
  /**
   * Optional pagination props. When `onPageChange` is provided, the pagination bar is rendered.
   */
  totalCount?: number;
  totalPages?: number;
  currentPage?: number;
  pageSize?: number;
  pageSizeOptions?: number[];
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
}

export function DataTable<TData extends RowData>({
  data,
  columns,
  isLoading = false,
  sorting: controlledSorting,
  onSortingChange,
  initialSorting = [],
  manualSorting = false,
  enableSortingRemoval = true,
  enableMultiSort = false,
  getRowId,
  onRowClick,
  gridColsClass,
  rowEstimateSize = 56,
  emptyMessage = 'Nenhum registro encontrado.',
  totalCount,
  totalPages = 1,
  currentPage = 1,
  pageSize = 100,
  pageSizeOptions = [20, 50, 100, 200, 500],
  onPageChange,
  onPageSizeChange,
}: DataTableProps<TData>) {
  const parentRef = useRef<HTMLDivElement>(null);
  const [internalSorting, setInternalSorting] =
    useState<SortingState>(initialSorting);

  const activeSorting = controlledSorting ?? internalSorting;

  const handleSortingChange: OnChangeFn<SortingState> = (
    updater: Updater<SortingState>
  ) => {
    if (onSortingChange) {
      onSortingChange(updater);
    } else {
      setInternalSorting((prev) =>
        typeof updater === 'function' ? updater(prev) : updater
      );
    }
  };

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns,
    getRowId,
    manualSorting,
    enableSortingRemoval,
    enableMultiSort,
    sortDescFirst: false,
    state: {
      sorting: activeSorting,
    },
    onSortingChange: handleSortingChange,
  });

  const { rows } = table.getRowModel();
  const leafColumns = table.getAllLeafColumns();
  const visibleColumnsCount = leafColumns.length || columns.length;

  const resolvedGridColsClass =
    gridColsClass ||
    `grid grid-cols-[repeat(${visibleColumnsCount},minmax(120px,1fr))] w-full`;

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowEstimateSize,
    overscan: 10,
  });

  const renderSortIcon = (isSorted: false | 'asc' | 'desc') => {
    const isActive = isSorted !== false;
    return (
      <div className="relative flex items-center justify-center w-4 h-4 ml-1 overflow-hidden shrink-0">
        <ArrowUpDown
          size={14}
          className={`absolute transition-all duration-300 ease-in-out ${
            isActive
              ? 'opacity-0 scale-50'
              : 'opacity-40 scale-100 group-hover:opacity-100'
          }`}
        />
        <ArrowUp
          size={14}
          className={`absolute text-indigo-500 transition-all duration-300 ease-in-out ${
            !isActive
              ? 'opacity-0 translate-y-4'
              : 'opacity-100 translate-y-0'
          } ${isSorted === 'desc' ? 'rotate-180' : 'rotate-0'}`}
        />
      </div>
    );
  };

  const resolvedTotalCount = totalCount ?? rows.length;

  return (
    <div className="flex flex-col h-full bg-transparent overflow-hidden">
      <div
        ref={parentRef}
        className="flex-1 overflow-auto relative custom-scrollbar"
        style={{ minHeight: '400px' }}
      >
        <table className="w-full text-sm text-left block">
          <thead className="text-[11px] text-slate-400 font-bold uppercase sticky top-0 z-20 block w-full bg-white/90 backdrop-blur-md border-b border-slate-100">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className={resolvedGridColsClass}>
                {headerGroup.headers.map((header) => {
                  const meta = header.column.columnDef.meta;
                  const canSort = header.column.getCanSort();
                  const isSorted = header.column.getIsSorted();
                  const alignClass =
                    meta?.align === 'right'
                      ? 'justify-end text-right'
                      : meta?.align === 'center'
                        ? 'justify-center text-center'
                        : 'justify-start text-left';

                  return (
                    <th
                      key={header.id}
                      colSpan={header.colSpan}
                      aria-sort={
                        isSorted === 'asc'
                          ? 'ascending'
                          : isSorted === 'desc'
                            ? 'descending'
                            : 'none'
                      }
                      className={
                        meta?.headerClassName ??
                        'px-5 py-4 font-semibold tracking-wider'
                      }
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={`flex items-center group hover:text-slate-700 transition-colors w-full cursor-pointer select-none ${alignClass} ${
                            isSorted ? 'text-indigo-600' : ''
                          }`}
                        >
                          <table.FlexRender header={header} />
                          {renderSortIcon(isSorted)}
                        </button>
                      ) : (
                        <div className={`flex items-center w-full ${alignClass}`}>
                          <table.FlexRender header={header} />
                        </div>
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>

          <tbody
            className="block relative w-full"
            style={{
              height: isLoading ? 'auto' : `${rowVirtualizer.getTotalSize()}px`,
            }}
          >
            {isLoading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <tr
                  key={`skeleton-${i}`}
                  className={`${resolvedGridColsClass} items-center border-b border-slate-50`}
                >
                  {leafColumns.map((column) => {
                    const meta = column.columnDef.meta;
                    return (
                      <td
                        key={column.id}
                        className={`px-5 py-4 ${
                          meta?.align === 'right'
                            ? 'flex justify-end'
                            : meta?.align === 'center'
                              ? 'flex justify-center'
                              : ''
                        }`}
                      >
                        <div
                          className={
                            meta?.skeletonClassName ??
                            'h-4 bg-slate-200/70 rounded animate-pulse w-24'
                          }
                        />
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr className="block w-full">
                <td
                  colSpan={visibleColumnsCount}
                  className="text-center py-12 text-slate-400 flex flex-col items-center justify-center w-full"
                >
                  <div className="bg-slate-100 p-4 rounded-full mb-3">
                    <ArrowUpDown size={24} className="opacity-30" />
                  </div>
                  <p>{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              rowVirtualizer.getVirtualItems().map((virtualRow) => {
                const row = rows[virtualRow.index];
                return (
                  <tr
                    key={row.id}
                    onClick={
                      onRowClick ? () => onRowClick(row.original) : undefined
                    }
                    className={`${resolvedGridColsClass} items-center absolute border-b border-slate-50 transition-all hover:bg-slate-50/80 group rounded-2xl hover:scale-[0.995] hover:shadow-sm bg-white ${
                      onRowClick ? 'cursor-pointer' : ''
                    }`}
                    style={{
                      height: `${virtualRow.size}px`,
                      transform: `translateY(${virtualRow.start}px)`,
                    }}
                  >
                    {row.getAllCells().map((cell) => {
                      const meta = cell.column.columnDef.meta;
                      return (
                        <td
                          key={cell.id}
                          className={
                            meta?.cellClassName ??
                            `px-5 py-3 ${
                              meta?.align === 'right'
                                ? 'text-right'
                                : meta?.align === 'center'
                                  ? 'text-center'
                                  : ''
                            }`
                          }
                        >
                          <table.FlexRender cell={cell} />
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {onPageChange && (
        <div className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 bg-transparent border-t border-slate-100 gap-4 mt-auto">
          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-500 hidden sm:block">
              Mostrando{' '}
              <span className="font-semibold text-slate-700">
                {resolvedTotalCount === 0
                  ? 0
                  : (currentPage - 1) * pageSize + 1}
              </span>{' '}
              até{' '}
              <span className="font-semibold text-slate-700">
                {Math.min(currentPage * pageSize, resolvedTotalCount)}
              </span>{' '}
              de{' '}
              <span className="font-semibold text-slate-700">
                {resolvedTotalCount}
              </span>{' '}
              registros
            </div>
            {onPageSizeChange && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-500">
                  Itens por página:
                </span>
                <div className="relative group">
                  <select
                    value={pageSize}
                    onChange={(e) => onPageSizeChange(Number(e.target.value))}
                    className="appearance-none bg-white border-none rounded-full pl-4 pr-8 py-2 text-sm font-bold text-slate-600 shadow-[0_4px_15px_rgb(0,0,0,0.04)] focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all cursor-pointer"
                  >
                    {pageSizeOptions.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-slate-600 transition-colors">
                    <ChevronDown size={14} />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1 || isLoading}
              className="p-3 rounded-full bg-white text-indigo-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_4px_15px_rgb(0,0,0,0.04)] cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-medium px-4 text-slate-500">
              Página <span className="text-slate-700">{currentPage}</span> de{' '}
              <span className="text-slate-700">{Math.max(1, totalPages)}</span>
            </span>
            <button
              type="button"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages || isLoading}
              className="p-3 rounded-full bg-white text-indigo-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_4px_15px_rgb(0,0,0,0.04)] cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
