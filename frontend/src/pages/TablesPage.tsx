import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { getTables, createTable, deleteTable, openOrder } from '../services/api';
import { Table } from '../types';
import { useUser } from '../contexts/UserContext';
import toast from 'react-hot-toast';

const statusConfig = {
  DISPONIVEL:            { label: 'Disponível',         bg: 'bg-[#1a1a1a]',          border: 'border-white/10',        badge: 'bg-green-500/20 text-green-300',  dot: 'bg-green-400' },
  OCUPADA:               { label: 'Ocupada',             bg: 'bg-blue-500/5',          border: 'border-blue-500/30',     badge: 'bg-blue-500/20 text-blue-300',    dot: 'bg-blue-400 animate-pulse' },
  AGUARDANDO_PAGAMENTO:  { label: 'Aguardando pagto.',   bg: 'bg-amber-500/5',         border: 'border-amber-500/30',    badge: 'bg-amber-500/20 text-amber-300',  dot: 'bg-amber-400 animate-pulse' },
};

export default function TablesPage() {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useUser();
  const navigate = useNavigate();

  const load = () => getTables().then(setTables).catch(() => toast.error('Erro ao carregar mesas')).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  async function handleAddTable() {
    const numbers = tables.map(t => t.number);
    const next = numbers.length > 0 ? Math.max(...numbers) + 1 : 1;
    await createTable({ number: next });
    toast.success(`Mesa ${next} criada!`);
    load();
  }

  async function handleDeleteTable(id: number, e: React.MouseEvent) {
    e.stopPropagation();
    if (!confirm('Remover esta mesa?')) return;
    await deleteTable(id).catch(err => { toast.error(err.response?.data?.message || 'Erro'); throw err; });
    toast.success('Mesa removida');
    load();
  }

  async function handleOpenTable(table: Table) {
    if (table.status !== 'DISPONIVEL') {
      navigate(`/tables/${table.id}`);
      return;
    }
    if (currentUser?.role === 'CAIXA') {
      toast.error('Caixa não pode abrir mesas');
      return;
    }
    try {
      await openOrder({ tableId: table.id, openedById: currentUser?.id });
      toast.success(`Mesa ${table.number} aberta!`);
      navigate(`/tables/${table.id}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erro ao abrir mesa');
    }
  }

  if (loading) return <p className="text-white/30 animate-pulse">Carregando mesas...</p>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Mesas</h1>
          <p className="text-white/40 mt-1">{tables.length} mesas cadastradas</p>
        </div>
        {currentUser?.role === 'ADMIN' && (
          <button
            onClick={handleAddTable}
            className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
          >
            <Plus size={16} /> Adicionar mesa
          </button>
        )}
      </div>

      {/* Legend */}
      <div className="flex gap-4 text-xs text-white/40">
        {Object.entries(statusConfig).map(([k, v]) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${v.dot}`} />
            {v.label}
          </span>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {tables.map(table => {
          const cfg = statusConfig[table.status];
          return (
            <div
              key={table.id}
              onClick={() => handleOpenTable(table)}
              className={`relative cursor-pointer ${cfg.bg} border ${cfg.border} rounded-2xl p-5 hover:scale-105 transition-all duration-150 group`}
            >
              {currentUser?.role === 'ADMIN' && table.status === 'DISPONIVEL' && (
                <button
                  onClick={(e) => handleDeleteTable(table.id, e)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 text-white/20 hover:text-red-400 transition-all"
                >
                  <Trash2 size={13} />
                </button>
              )}
              <p className="font-display text-4xl font-bold text-white mb-3">{table.number}</p>
              <span className={`text-xs px-2 py-1 rounded-full ${cfg.badge}`}>{cfg.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
