import { NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Package,
  Truck,
  Radar,
  Kanban,
  ChevronRight,
} from 'lucide-react';

export function Sidebar() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const isTransitFilter =
    location.pathname === '/remessas' &&
    searchParams.get('status') === 'Em Trânsito';

  const navItems = [
    {
      label: 'Dashboard',
      sublabel: 'Métricas & Gráficos',
      to: '/dashboard',
      icon: BarChart3,
      isActive: location.pathname === '/dashboard',
    },
    {
      label: 'Remessas',
      sublabel: 'Tabela & Quadro Kanban',
      to: '/remessas',
      icon: Package,
      isActive:
        location.pathname === '/remessas' &&
        !isTransitFilter &&
        searchParams.get('view') !== 'kanban',
    },
    {
      label: 'Quadro Kanban',
      sublabel: 'Fluxo de Processos',
      to: '/remessas?view=kanban',
      icon: Kanban,
      isActive:
        location.pathname === '/remessas' &&
        searchParams.get('view') === 'kanban',
    },
    {
      label: 'Em Trânsito',
      sublabel: 'Monitoramento Ativo',
      to: '/remessas?status=Em+Tr%C3%A2nsito',
      icon: Truck,
      isActive: isTransitFilter,
    },
    {
      label: 'Torre de Rastreio',
      sublabel: 'Telemetria & SLA',
      to: '/rastreio/SHP-10055',
      icon: Radar,
      isActive: location.pathname.startsWith('/rastreio'),
    },
  ];

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="bg-white rounded-[32px] p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col gap-6 sticky top-6">
        <div className="px-3 pt-2">
          <p className="text-[11px] font-black uppercase tracking-widest text-slate-400">
            Navegação Principal
          </p>
        </div>

        <nav className="flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.label}
                to={item.to}
                className={`group flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl transition-all shrink-0 lg:shrink ${
                  item.isActive
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/25'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`p-2 rounded-xl transition-colors ${
                      item.isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-500'
                    }`}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="text-left truncate">
                    <p className="text-sm font-bold leading-tight">
                      {item.label}
                    </p>
                    <p
                      className={`text-[11px] font-medium truncate hidden sm:block ${
                        item.isActive
                          ? 'text-indigo-100'
                          : 'text-slate-400 group-hover:text-indigo-400'
                      }`}
                    >
                      {item.sublabel}
                    </p>
                  </div>
                </div>
                <ChevronRight
                  size={15}
                  className={`hidden lg:block transition-transform ${
                    item.isActive
                      ? 'text-white translate-x-0.5'
                      : 'text-slate-300 group-hover:text-indigo-400 group-hover:translate-x-0.5'
                  }`}
                />
              </NavLink>
            );
          })}
        </nav>

        {/* Roadmap Badge: Kanban Mode Preview */}
        <div className="hidden lg:flex flex-col gap-2.5 p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/50 border border-indigo-100/60">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-indigo-600">
              <Kanban size={16} />
              <span className="text-xs font-black uppercase tracking-wider">
                Modo Kanban
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-600 text-[10px] font-black uppercase">
              Roadmap
            </span>
          </div>
          <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
            Em breve: visualização por colunas de processo (Doca → Expedição → Trânsito → Entregue).
          </p>
        </div>
      </div>
    </aside>
  );
}
