import { useEffect, useState } from 'react';
import { getOrders, confirmPayment } from '../services/api';
import { Order, OrderStatus } from '../types';
import { useUser } from '../contexts/UserContext';
import { CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const statusConfig: Record<OrderStatus, { label: string; badge: string }> = {
  ABERTA:                { label: 'Aberta',              badge: 'bg-blue-500/20 text-blue-300' },
  AGUARDANDO_PAGAMENTO:  { label: 'Aguard. Pagamento',   badge: 'bg-amber-500/20 text-amber-300' },
  PAGA:                  { label: 'Paga',                badge: 'bg-green-500/20 text-green-300' },
};

const filters: { key: OrderStatus | 'TODAS'; label: string }[] = [
  { key: 'TODAS', label: 'Todas' },
  { key: 'ABERTA', label: 'Abertas' },
  { key: 'AGUARDANDO_PAGAMENTO', label: 'Aguardando' },
  { key: 'PAGA', label: 'Pagas' },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | 'TODAS'>('TODAS');
  const [loading, setLoading] = useState(true);
  const { currentUser } = useUser();

  const load = () => getOrders().then(setOrders).catch(() => toast.error('Erro ao carregar comandas')).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleConfirm = async (orderId: number) => {
    try {
      await confirmPayment(orderId);
      toast.success('Pagamento confirmado!');
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erro');
    }
  };

  const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const filtered = filter === 'TODAS' ? orders : orders.filter(o => o.status === filter);

  if (loading) return <p className="text-white/30 animate-pulse">Carregando comandas...</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Comandas</h1>
        <p className="text-white/40 mt-1">Histórico e status de todas as comandas</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {filters.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === f.key
                ? 'bg-brand-500 text-white'
                : 'bg-white/5 text-white/50 hover:bg-white/10'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-white/30 text-sm py-8 text-center">Nenhuma comanda encontrada.</p>
      )}

      <div className="space-y-2">
        {filtered.map(order => (
          <div key={order.id} className="bg-[#141414] border border-white/5 rounded-xl px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-5">
              <div className="text-center w-12">
                <p className="font-display text-2xl font-bold text-white">{order.table?.number ?? '—'}</p>
                <p className="text-white/30 text-xs">mesa</p>
              </div>
              <div>
                <p className="text-white/50 text-xs">Comanda #{order.id}</p>
                <p className="text-white/30 text-xs mt-0.5">
                  {new Date(order.createdAt).toLocaleDateString('pt-BR')} · {new Date(order.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </p>
                <p className="text-white/30 text-xs mt-0.5">{order.items?.length ?? 0} itens</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className={`text-xs px-3 py-1 rounded-full ${statusConfig[order.status].badge}`}>
                {statusConfig[order.status].label}
              </span>
              <span className="text-white font-semibold min-w-[80px] text-right">{fmt(order.total)}</span>
              {order.status === 'AGUARDANDO_PAGAMENTO' && (currentUser?.role === 'CAIXA' || currentUser?.role === 'ADMIN') && (
                <button
                  onClick={() => handleConfirm(order.id)}
                  className="flex items-center gap-1.5 text-xs bg-green-500/15 hover:bg-green-500/25 text-green-300 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <CheckCircle size={13} /> Confirmar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
