import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Shipment } from '../api/mockData';
import {
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  MapPin,
  ArrowRight,
  ExternalLink,
  GripVertical,
} from 'lucide-react';

interface KanbanBoardProps {
  shipments: Shipment[];
  isLoading?: boolean;
  onStatusChange: (shipmentId: string, newStatus: Shipment['status']) => void;
  updatingId?: string | null;
}

const KANBAN_COLUMNS: {
  status: Shipment['status'];
  title: string;
  subtitle: string;
  icon: typeof Clock;
  badgeClass: string;
  borderClass: string;
  dotClass: string;
  nextStatus?: Shipment['status'];
}[] = [
  {
    status: 'Pendente',
    title: 'Doca & Triagem',
    subtitle: 'Aguardando expedição',
    icon: Clock,
    badgeClass: 'bg-orange-50 text-orange-600 border-orange-100',
    borderClass: 'border-orange-200/70',
    dotClass: 'bg-orange-500',
    nextStatus: 'Em Trânsito',
  },
  {
    status: 'Em Trânsito',
    title: 'Em Trânsito',
    subtitle: 'Corredor rodoviário ativo',
    icon: Truck,
    badgeClass: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    borderClass: 'border-indigo-200/70',
    dotClass: 'bg-indigo-500',
    nextStatus: 'Entregue',
  },
  {
    status: 'Entregue',
    title: 'Entregue (POD)',
    subtitle: 'Recebimento confirmado',
    icon: CheckCircle2,
    badgeClass: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    borderClass: 'border-emerald-200/70',
    dotClass: 'bg-emerald-500',
  },
  {
    status: 'Cancelado',
    title: 'Cancelado / Retido',
    subtitle: 'Exceções operacionais',
    icon: XCircle,
    badgeClass: 'bg-rose-50 text-rose-600 border-rose-100',
    borderClass: 'border-rose-200/70',
    dotClass: 'bg-rose-500',
    nextStatus: 'Pendente',
  },
];

export function KanbanBoard({
  shipments,
  isLoading = false,
  onStatusChange,
  updatingId,
}: KanbanBoardProps) {
  const navigate = useNavigate();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<
    Shipment['status'] | null
  >(null);

  const formatBRL = (val: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(val);

  const handleDrop = (targetStatus: Shipment['status']) => {
    if (draggedId) {
      const current = shipments.find((s) => s.id === draggedId);
      if (current && current.status !== targetStatus) {
        onStatusChange(draggedId, targetStatus);
      }
    }
    setDraggedId(null);
    setDragOverColumn(null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
      {KANBAN_COLUMNS.map((col) => {
        const Icon = col.icon;
        const columnItems = shipments.filter((s) => s.status === col.status);
        const totalColumnValue = columnItems.reduce(
          (acc, item) => acc + item.value,
          0
        );
        const isDropTarget = dragOverColumn === col.status;

        return (
          <div
            key={col.status}
            onDragOver={(e) => {
              e.preventDefault();
              if (dragOverColumn !== col.status) setDragOverColumn(col.status);
            }}
            onDragLeave={() => setDragOverColumn(null)}
            onDrop={() => handleDrop(col.status)}
            className={`bg-white rounded-[28px] p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col h-[600px] border-2 transition-all ${
              isDropTarget
                ? `${col.borderClass} bg-indigo-50/20 scale-[1.01]`
                : 'border-transparent'
            }`}
          >
            {/* Column Header */}
            <div className="p-2 pb-3 border-b border-slate-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`p-2 rounded-2xl border ${col.badgeClass}`}>
                  <Icon size={16} />
                </div>
                <div className="truncate">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-slate-800 truncate">
                      {col.title}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-black">
                      {columnItems.length}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-medium truncate">
                    {formatBRL(totalColumnValue)} na página
                  </p>
                </div>
              </div>
            </div>

            {/* Cards List */}
            <div className="flex-1 overflow-y-auto space-y-3 pt-3 pr-1 custom-scrollbar">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-32 rounded-2xl bg-slate-100/80 animate-pulse p-4"
                  />
                ))
              ) : columnItems.length === 0 ? (
                <div className="h-44 rounded-2xl border-2 border-dashed border-slate-100 flex flex-col items-center justify-center text-center p-4 text-slate-400">
                  <p className="text-xs font-bold">Nenhuma remessa nesta etapa</p>
                  <p className="text-[11px] mt-1">
                    Arraste um card para cá para atualizar o status
                  </p>
                </div>
              ) : (
                columnItems.slice(0, 25).map((item) => {
                  const isUpdating = updatingId === item.id;
                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={() => setDraggedId(item.id)}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverColumn(null);
                      }}
                      className={`p-4 rounded-2xl bg-[#f8faff] hover:bg-white border border-slate-100 hover:border-indigo-200 hover:shadow-md transition-all cursor-grab active:cursor-grabbing group ${
                        isUpdating ? 'opacity-50 pointer-events-none' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-1.5">
                          <GripVertical
                            size={14}
                            className="text-slate-300 group-hover:text-indigo-400"
                          />
                          <button
                            type="button"
                            onClick={() => navigate(`/rastreio/${item.id}`)}
                            className="text-xs font-black text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            {item.id}
                            <ExternalLink size={11} />
                          </button>
                        </div>
                        <span className="text-[11px] font-bold text-slate-400">
                          {item.trackingNumber}
                        </span>
                      </div>

                      <div className="space-y-1 text-xs font-medium text-slate-600 mb-3">
                        <div className="flex items-center gap-1.5 truncate">
                          <MapPin size={12} className="text-slate-400 shrink-0" />
                          <span className="truncate">{item.origin}</span>
                          <ArrowRight size={11} className="text-indigo-400 shrink-0" />
                          <span className="font-bold text-slate-700 truncate">
                            {item.destination}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2.5 border-t border-slate-100">
                        <span className="text-xs font-black text-slate-800">
                          {formatBRL(item.value)}
                        </span>

                        {col.nextStatus && (
                          <button
                            type="button"
                            onClick={() =>
                              onStatusChange(item.id, col.nextStatus!)
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white hover:bg-indigo-500 text-slate-600 hover:text-white border border-slate-200 hover:border-indigo-500 text-[10px] font-bold transition-colors cursor-pointer"
                            title={`Mover para ${col.nextStatus}`}
                          >
                            <span>Avançar</span>
                            <ArrowRight size={10} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
