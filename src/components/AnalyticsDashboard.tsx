import { useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  fetchDashboardStats,
  fetchDashboardAnalytics,
  fetchNotifications,
  initialNotifications,
} from '../api/mockData';
import {
  Package,
  Truck,
  CheckCircle2,
  TrendingUp,
  ArrowUpRight,
  AlertTriangle,
  MapPin,
  DollarSign,
} from 'lucide-react';

export function AnalyticsDashboard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // If navigated with table filter query params (e.g. ?search=...), forward to /remessas
  useEffect(() => {
    if (
      searchParams.has('search') ||
      searchParams.has('status') ||
      searchParams.has('page') ||
      searchParams.has('sortField')
    ) {
      navigate(`/remessas?${searchParams.toString()}`, { replace: true });
    }
  }, [searchParams, navigate]);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: fetchDashboardStats,
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['dashboardAnalytics'],
    queryFn: fetchDashboardAnalytics,
  });

  const { data: notifications = initialNotifications } = useQuery({
    queryKey: ['notifications'],
    queryFn: fetchNotifications,
  });

  const formatBRL = (value: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(value);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white shadow-[0_4px_20px_rgb(0,0,0,0.03)] mb-2">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-600">
              Módulo Analítico B2B
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">
            Visão Executiva & Indicadores Logísticos
          </h1>
        </div>

        <Link
          to="/remessas"
          className="inline-flex items-center gap-2 px-5 py-3 bg-indigo-500 text-white rounded-full hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/25 font-bold text-sm"
        >
          <span>Abrir Tabela de Remessas</span>
          <ArrowUpRight size={16} />
        </Link>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="bg-white rounded-[32px] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total de Remessas
            </p>
            <div className="p-2.5 bg-indigo-50 text-indigo-500 rounded-2xl">
              <Package size={18} />
            </div>
          </div>
          <h3 className="text-3xl font-black text-slate-800">
            {statsLoading
              ? '...'
              : stats?.totalShipments.toLocaleString('pt-BR')}
          </h3>
          <p className="text-xs font-semibold text-slate-400 mt-auto">
            Base consolidada em 5 hubs nacionais
          </p>
        </div>

        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[32px] p-6 shadow-lg shadow-indigo-500/25 flex flex-col gap-3 text-white">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-indigo-100 uppercase tracking-wider">
              Em Trânsito Agora
            </p>
            <div className="p-2.5 bg-white/20 rounded-2xl backdrop-blur-sm">
              <Truck size={18} />
            </div>
          </div>
          <h3 className="text-3xl font-black">
            {statsLoading
              ? '...'
              : stats?.inTransitCount.toLocaleString('pt-BR')}
          </h3>
          <p className="text-xs font-semibold text-indigo-100 mt-auto">
            {stats
              ? `${Math.round((stats.inTransitCount / stats.totalShipments) * 100)}% da frota em deslocamento`
              : 'Monitoramento via satélite'}
          </p>
        </div>

        <div className="bg-white rounded-[32px] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Entregas Concluídas
            </p>
            <div className="p-2.5 bg-emerald-50 text-emerald-500 rounded-2xl">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <h3 className="text-3xl font-black text-slate-800">
            {statsLoading
              ? '...'
              : stats?.deliveredCount.toLocaleString('pt-BR')}
          </h3>
          <p className="text-xs font-semibold text-emerald-600 mt-auto">
            {stats ? `${stats.deliveryRate}% do volume total entregue` : '...'}
          </p>
        </div>

        <div className="bg-white rounded-[32px] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Valor Total Movimentado
            </p>
            <div className="p-2.5 bg-amber-50 text-amber-500 rounded-2xl">
              <DollarSign size={18} />
            </div>
          </div>
          <h3 className="text-2xl font-black text-slate-800">
            {statsLoading || !stats ? '...' : formatBRL(stats.totalValue)}
          </h3>
          <p className="text-xs font-semibold text-slate-400 mt-auto">
            Ticket médio: {stats ? formatBRL(stats.averageTicket) : '...'}
          </p>
        </div>
      </div>

      {/* Main Charts Row: Area Trend + Status Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Area Chart: Volume & Revenue Trend */}
        <div className="xl:col-span-2 bg-white rounded-[32px] p-6 md:p-7 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp size={18} className="text-indigo-500" />
                <h2 className="text-lg font-black text-slate-800">
                  Evolução de Remessas & Entregas por Período
                </h2>
              </div>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Comparativo entre volume total expedido, cargas em trânsito e entregas finalizadas
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-indigo-600">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                Total Expedido
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-600">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Entregues
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            {analyticsLoading || !analytics ? (
              <div className="w-full h-full bg-slate-100/70 rounded-2xl animate-pulse" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={analytics.monthlyTrend}
                  margin={{ top: 10, right: 16, left: -10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorRemessas" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorEntregues" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="period"
                    tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '16px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.08)',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="remessas"
                    name="Total de Remessas"
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorRemessas)"
                  />
                  <Area
                    type="monotone"
                    dataKey="entregues"
                    name="Entregues"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorEntregues)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Donut Chart: Status Distribution */}
        <div className="bg-white rounded-[32px] p-6 md:p-7 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col">
          <div className="mb-4">
            <h2 className="text-lg font-black text-slate-800">
              Distribuição por Status
            </h2>
            <p className="text-xs font-medium text-slate-400 mt-0.5">
              Clique em um status abaixo para filtrar na tabela de remessas
            </p>
          </div>

          <div className="h-52 w-full">
            {analyticsLoading || !analytics ? (
              <div className="w-full h-full bg-slate-100/70 rounded-2xl animate-pulse" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.statusDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={82}
                    paddingAngle={4}
                  >
                    {analytics.statusDistribution.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [
                      `${Number(value).toLocaleString('pt-BR')} remessas`,
                      'Volume',
                    ]}
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '16px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-auto pt-2">
            {analytics?.statusDistribution.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() =>
                  navigate(`/remessas?status=${encodeURIComponent(item.name)}`)
                }
                className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50/80 hover:bg-indigo-50/70 transition-colors text-left cursor-pointer group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-xs font-bold text-slate-700 group-hover:text-indigo-600 truncate">
                    {item.name}
                  </span>
                </div>
                <span className="text-xs font-black text-slate-800 ml-1">
                  {item.value.toLocaleString('pt-BR')}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Second Row: BarChart by Hub + Critical Alerts Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* BarChart: Volume por Centro de Origem */}
        <div className="xl:col-span-2 bg-white rounded-[32px] p-6 md:p-7 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <MapPin size={18} className="text-indigo-500" />
                <h2 className="text-lg font-black text-slate-800">
                  Desempenho por Hub Logístico de Origem
                </h2>
              </div>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Volume expedido, entregas concluídas e cargas em trânsito por centro de distribuição
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            {analyticsLoading || !analytics ? (
              <div className="w-full h-full bg-slate-100/70 rounded-2xl animate-pulse" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.originPerformance}
                  margin={{ top: 5, right: 16, left: -10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis
                    dataKey="shortHub"
                    tick={{ fontSize: 12, fill: '#64748b', fontWeight: 700 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 600 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '16px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  />
                  <Bar
                    dataKey="shipments"
                    name="Total Expedido"
                    fill="#6366f1"
                    radius={[8, 8, 0, 0]}
                  />
                  <Bar
                    dataKey="delivered"
                    name="Entregues"
                    fill="#10b981"
                    radius={[8, 8, 0, 0]}
                  />
                  <Bar
                    dataKey="inTransit"
                    name="Em Trânsito"
                    fill="#a855f7"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Critical Shipments / Quick Action Feed */}
        <div className="bg-white rounded-[32px] p-6 md:p-7 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-black text-slate-800">
                Monitoramento Prioritário
              </h2>
              <p className="text-xs font-medium text-slate-400 mt-0.5">
                Ocorrências recentes da Torre de Controle
              </p>
            </div>
            <AlertTriangle size={18} className="text-orange-500" />
          </div>

          <div className="space-y-3 flex-1">
            {notifications.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                to={`/rastreio/${item.shipmentId}`}
                className="block p-3.5 rounded-2xl bg-[#f8faff] hover:bg-indigo-50/70 border border-slate-100 transition-all group"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-white text-indigo-600 font-black text-[11px] border border-indigo-100">
                    {item.shipmentId}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">
                    {item.time}
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-700 group-hover:text-indigo-600 transition-colors">
                  {item.title}
                </p>
                <p className="text-[11px] text-slate-500 font-medium mt-0.5 line-clamp-1">
                  {item.routeHighlight}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
