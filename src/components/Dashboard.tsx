import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createColumnHelper,
  type OnChangeFn,
  type SortingState,
} from '@tanstack/react-table';
import {
  fetchShipments,
  fetchDashboardStats,
  updateShipmentStatus,
  type Shipment,
} from '../api/mockData';
import { DataTable, type DataTableFeatures } from './DataTable';
import { KanbanBoard } from './KanbanBoard';
import {
  Package,
  Truck,
  CheckCircle,
  Search,
  Download,
  ChevronDown,
  Filter,
  TableProperties,
  Kanban,
} from 'lucide-react';

const columnHelper = createColumnHelper<DataTableFeatures, Shipment>();

const SHIPMENT_GRID_COLS =
  'grid grid-cols-[140px_160px_140px_minmax(200px,1fr)_minmax(200px,1fr)_140px] w-full';

export function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const page = parseInt(searchParams.get('page') || '1', 10);
  const statusFilter = searchParams.get('status') || 'Todos';
  const searchQuery = searchParams.get('search') || '';
  const sortField = (searchParams.get('sortField') || '') as
    | keyof Shipment
    | '';
  const sortOrder = (searchParams.get('sortOrder') || 'asc') as 'asc' | 'desc';
  const pageSize = Number(searchParams.get('pageSize')) || 100;
  const viewMode = (searchParams.get('view') || 'table') as 'table' | 'kanban';

  const [searchInput, setSearchInput] = useState(searchQuery);
  const queryClient = useQueryClient();

  const statusMutation = useMutation({
    mutationFn: ({
      shipmentId,
      newStatus,
    }: {
      shipmentId: string;
      newStatus: Shipment['status'];
    }) => updateShipmentStatus(shipmentId, newStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shipments'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardStats'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardAnalytics'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['shipmentDetails'] });
    },
  });

  const sorting = useMemo<SortingState>(
    () =>
      sortField
        ? [{ id: sortField, desc: sortOrder === 'desc' }]
        : [],
    [sortField, sortOrder]
  );

  const columns = useMemo(
    () => [
      columnHelper.accessor('id', {
        header: 'ID',
        meta: {
          cellClassName:
            'px-5 py-3 font-bold text-indigo-500 underline underline-offset-4 decoration-indigo-100 cursor-pointer hover:text-indigo-600',
          skeletonClassName:
            'h-4 bg-slate-200/70 rounded animate-pulse w-16',
        },
      }),
      columnHelper.accessor('trackingNumber', {
        header: 'Rastreio',
        meta: {
          cellClassName:
            'px-5 py-3 text-slate-400 group-hover:text-indigo-500 transition-colors font-medium tracking-wide text-sm',
          skeletonClassName:
            'h-4 bg-slate-200/70 rounded animate-pulse w-24',
        },
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (info) => {
          const status = info.getValue();
          return (
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm border uppercase tracking-wider ${
                status === 'Entregue'
                  ? 'bg-emerald-50 text-emerald-500 border-emerald-100'
                  : status === 'Em Trânsito'
                    ? 'bg-blue-50 text-blue-500 border-blue-100'
                    : status === 'Cancelado'
                      ? 'bg-rose-50 text-rose-500 border-rose-100'
                      : 'bg-orange-50 text-orange-500 border-orange-100'
              }`}
            >
              {status}
            </span>
          );
        },
        meta: {
          cellClassName: 'px-5 py-3',
          skeletonClassName:
            'h-6 bg-slate-200/70 rounded-full animate-pulse w-24',
        },
      }),
      columnHelper.accessor('origin', {
        header: 'Origem',
        meta: {
          cellClassName:
            'px-5 py-3 truncate text-slate-600 font-medium text-sm',
          skeletonClassName:
            'h-4 bg-slate-200/70 rounded animate-pulse w-32',
        },
      }),
      columnHelper.accessor('destination', {
        header: 'Destino',
        meta: {
          cellClassName:
            'px-5 py-3 truncate text-slate-600 font-medium text-sm',
          skeletonClassName:
            'h-4 bg-slate-200/70 rounded animate-pulse w-32',
        },
      }),
      columnHelper.accessor('value', {
        header: 'Valor',
        cell: (info) =>
          new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          }).format(info.getValue()),
        meta: {
          align: 'right',
          cellClassName: 'px-5 py-3 text-right font-medium',
          skeletonClassName:
            'h-4 bg-slate-200/70 rounded animate-pulse w-20',
        },
      }),
    ],
    []
  );

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [
      'shipments',
      { page, pageSize, statusFilter, searchQuery, sortField, sortOrder },
    ],
    queryFn: () =>
      fetchShipments({
        page,
        pageSize,
        status: statusFilter,
        search: searchQuery,
        sortField,
        sortOrder,
      }),
    placeholderData: (prev) => prev,
  });

  const { data: stats } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: fetchDashboardStats,
  });

  const updateParams = useCallback(
    (newParams: Record<string, string>) => {
      const params = new URLSearchParams(searchParams);
      Object.entries(newParams).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });
      setSearchParams(params);
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchInput !== searchQuery) {
        updateParams({ search: searchInput, page: '1' });
      }
    }, 500);
    return () => clearTimeout(handler);
  }, [searchInput, searchQuery, updateParams]);

  const handleSortingChange: OnChangeFn<SortingState> = (updater) => {
    const nextSorting =
      typeof updater === 'function' ? updater(sorting) : updater;

    if (nextSorting.length > 0) {
      const { id, desc } = nextSorting[0];
      updateParams({
        sortField: id,
        sortOrder: desc ? 'desc' : 'asc',
      });
    } else {
      updateParams({
        sortField: '',
        sortOrder: '',
      });
    }
  };

  const handleExport = () => {
    if (!data?.data) return;
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'ID,Rastreio,Status,Origem,Destino,Valor\n' +
      data.data
        .map(
          (e) =>
            `${e.id},${e.trackingNumber},${e.status},"${e.origin}","${e.destination}",${e.value}`
        )
        .join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'relatorio_logistica.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="bg-white px-4 py-1.5 rounded-full shadow-[0_4px_20px_rgb(0,0,0,0.03)] inline-flex items-center gap-2 mb-2">
              <span className="text-xs font-black text-slate-600 tracking-wider uppercase">
                Módulo Operacional de Remessas
              </span>
              <div className="w-4 h-4 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-500">
                <span className="text-[10px]">👁</span>
              </div>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">
              Gestão & Listagem de Remessas
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {/* Table vs Kanban View Mode Switcher */}
            <div className="bg-white p-1 rounded-full shadow-[0_4px_20px_rgb(0,0,0,0.03)] flex items-center gap-1">
              <button
                type="button"
                onClick={() => updateParams({ view: 'table' })}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-indigo-500 text-white shadow-sm'
                    : 'text-slate-500 hover:text-indigo-600'
                }`}
              >
                <TableProperties size={15} />
                <span>Tabela</span>
              </button>
              <button
                type="button"
                onClick={() => updateParams({ view: 'kanban', status: 'Todos' })}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  viewMode === 'kanban'
                    ? 'bg-indigo-500 text-white shadow-sm'
                    : 'text-slate-500 hover:text-indigo-600'
                }`}
              >
                <Kanban size={15} />
                <span>Kanban</span>
              </button>
            </div>

            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-6 py-2.5 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 transition-colors shadow-sm font-semibold text-sm cursor-pointer"
            >
              <Download size={16} />
              Exportar CSV
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-[32px] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col gap-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-rose-100 to-orange-100 rounded-bl-full opacity-50 -z-10"></div>
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                Total de Remessas
              </p>
              <div className="p-2 bg-rose-50 text-rose-500 rounded-2xl">
                <Package size={20} />
              </div>
            </div>
            <h3 className="text-4xl font-black text-slate-800">
              {stats?.totalShipments?.toLocaleString('pt-BR') || '...'}
            </h3>
          </div>

          <div className="bg-gradient-to-br from-indigo-400 to-purple-500 rounded-[32px] p-6 shadow-lg shadow-indigo-500/30 flex flex-col gap-4 text-white">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-indigo-100 uppercase tracking-wider">
                Em Trânsito
              </p>
              <div className="p-2 bg-white/20 rounded-2xl backdrop-blur-sm">
                <Truck size={20} />
              </div>
            </div>
            <h3 className="text-4xl font-black">
              {stats?.inTransitCount?.toLocaleString('pt-BR') || '...'}
            </h3>
            <div className="flex gap-4 mt-auto text-indigo-100 text-sm font-medium">
              <span>
                {Math.round(
                  ((stats?.inTransitCount || 0) /
                    (stats?.totalShipments || 1)) *
                    100
                )}
                % ativos
              </span>
            </div>
          </div>

          <div className="bg-white rounded-[32px] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                Valor Total
              </p>
              <div className="p-2 bg-emerald-50 text-emerald-500 rounded-2xl">
                <CheckCircle size={20} />
              </div>
            </div>
            <h3 className="text-3xl font-black text-slate-800">
              {stats?.totalValue
                ? new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                    maximumFractionDigits: 0,
                  }).format(stats.totalValue)
                : '...'}
            </h3>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full sm:w-[400px] group">
              <Search
                className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors"
                size={18}
              />
              <input
                id="search-input"
                type="text"
                placeholder="Buscar por ID, rastreio, origem..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-12 pr-6 py-3.5 bg-white rounded-full shadow-[0_4px_20px_rgb(0,0,0,0.03)] border-none focus:outline-none focus:ring-2 focus:ring-indigo-100 text-slate-600 font-medium placeholder:text-slate-400 transition-all"
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="relative w-full sm:w-56 group">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors pointer-events-none">
                  <Filter size={18} />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    updateParams({ status: e.target.value, page: '1' })
                  }
                  className="w-full pl-12 pr-10 py-3.5 bg-white rounded-full shadow-[0_4px_20px_rgb(0,0,0,0.03)] border-none focus:outline-none focus:ring-2 focus:ring-indigo-100 text-slate-600 font-bold transition-all appearance-none cursor-pointer"
                >
                  <option value="Todos">Todos os Status</option>
                  <option value="Pendente">Pendente</option>
                  <option value="Em Trânsito">Em Trânsito</option>
                  <option value="Entregue">Entregue</option>
                  <option value="Cancelado">Cancelado</option>
                </select>
                <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-slate-600 transition-colors">
                  <ChevronDown size={16} />
                </div>
              </div>
            </div>
          </div>

          {viewMode === 'kanban' ? (
            <KanbanBoard
              shipments={data?.data || []}
              isLoading={isLoading}
              updatingId={
                statusMutation.isPending
                  ? statusMutation.variables?.shipmentId
                  : null
              }
              onStatusChange={(shipmentId, newStatus) =>
                statusMutation.mutate({ shipmentId, newStatus })
              }
            />
          ) : (
            <div className="h-[600px] bg-white rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-2">
              <DataTable<Shipment>
                data={data?.data || []}
                columns={columns}
                gridColsClass={SHIPMENT_GRID_COLS}
                getRowId={(row) => row.id}
                onRowClick={(shipment) => navigate(`/rastreio/${shipment.id}`)}
                sorting={sorting}
                onSortingChange={handleSortingChange}
                manualSorting
                totalCount={data?.totalCount || 0}
                totalPages={data?.totalPages || 0}
                currentPage={page}
                pageSize={pageSize}
                isLoading={isLoading || isFetching}
                onPageChange={(p) => updateParams({ page: p.toString() })}
                onPageSizeChange={(size) =>
                  updateParams({ pageSize: size.toString(), page: '1' })
                }
              />
            </div>
          )}
        </div>
    </div>
  );
}
