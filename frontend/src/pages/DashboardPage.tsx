import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { getDashboardSummary } from '../services/api';
import { DashboardSummary } from '../types';
import toast from 'react-hot-toast';

const statusLabel: Record<string, string> = {
  ABERTA: 'Aberta',
  AGUARDANDO_PAGAMENTO: 'Aguardando',
  PAGA: 'Paga',
};

const statusColors: Record<string, string> = {
  ABERTA: 'bg-blue-500/20 text-blue-300',
  AGUARDANDO_PAGAMENTO: 'bg-amber-500/20 text-amber-300',
  PAGA: 'bg-green-500/20 text-green-300',
};

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-[#141414] border border-white/5 rounded-2xl p-6">
      <p className="text-white/40 text-sm mb-2">{label}</p>
      <p className="font-display text-3xl font-bold text-white">{value}</p>
      {sub && <p className="text-white/30 text-xs mt-1">{sub}</p>}
    </div>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardSummary()
      .then(setData)
      .catch(() => toast.error('Erro ao carregar dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-white/30 animate-pulse">Carregando dashboard...</p>;
  if (!data) return null;

  const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-white/40 mt-1">Resumo do dia de hoje</p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Mesas abertas" value={data.openTables} sub="ocupadas + aguardando" />
        <StatCard label="Faturamento hoje" value={fmt(data.revenueToday)} sub="comandas pagas" />
        <StatCard label="Mesas atendidas" value={data.tablesServedToday} sub="hoje" />
        <StatCard label="Top item" value={data.topItems[0]?.name || '—'} sub={data.topItems[0] ? `${data.topItems[0].total} un.` : ''} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 5 items chart */}
        <div className="bg-[#141414] border border-white/5 rounded-2xl p-6">
          <h2 className="font-display font-bold text-white mb-6">Top 5 mais vendidos hoje</h2>
          {data.topItems.length === 0 ? (
            <p className="text-white/30 text-sm">Nenhuma venda registrada hoje.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.topItems} layout="vertical">
                <XAxis type="number" tick={{ fill: '#ffffff40', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fill: '#ffffff80', fontSize: 12 }} axisLine={false} tickLine={false} width={120} />
                <Tooltip
                  contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 8 }}
                  labelStyle={{ color: '#fff' }}
                  itemStyle={{ color: '#f97316' }}
                />
                <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                  {data.topItems.map((_, i) => (
                    <Cell key={i} fill={`rgba(249,115,22,${1 - i * 0.15})`} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent orders */}
        <div className="bg-[#141414] border border-white/5 rounded-2xl p-6">
          <h2 className="font-display font-bold text-white mb-6">Últimas comandas</h2>
          <div className="space-y-3">
            {data.recentOrders.length === 0 && (
              <p className="text-white/30 text-sm">Nenhuma comanda ainda.</p>
            )}
            {data.recentOrders.map(order => (
              <div key={order.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div>
                  <p className="text-white text-sm font-medium">Mesa {order.table?.number}</p>
                  <p className="text-white/30 text-xs">{new Date(order.createdAt).toLocaleTimeString('pt-BR')}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${statusColors[order.status]}`}>
                    {statusLabel[order.status]}
                  </span>
                  <span className="text-white/60 text-sm font-medium">{fmt(order.total)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
