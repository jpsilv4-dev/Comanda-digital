import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, CreditCard, CheckCircle } from 'lucide-react';
import {
  getActiveOrderByTable, getProducts,
  addItem, removeItem, requestPayment, confirmPayment
} from '../services/api';
import { Order, Product, Category } from '../types';
import { useUser } from '../contexts/UserContext';
import toast from 'react-hot-toast';

export default function TableDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser } = useUser();

  const [order, setOrder] = useState<Order | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [loadingOrder, setLoadingOrder] = useState(true);
  const [showMenu, setShowMenu] = useState(false);

  const tableId = parseInt(id!);

  const loadOrder = async () => {
    const o = await getActiveOrderByTable(tableId);
    setOrder(o);
    setLoadingOrder(false);
  };

  useEffect(() => {
    loadOrder();
    getProducts(true).then((prods: Product[]) => {
      setProducts(prods);
      const cats: Category[] = [];
      prods.forEach(p => { if (p.category && !cats.find(c => c.id === p.category.id)) cats.push(p.category); });
      setCategories(cats);
      if (cats.length > 0) setActiveCategory(cats[0].id);
    });
  }, [tableId]);

  const handleAddItem = async (product: Product) => {
    if (!order) return;
    try {
      const updated = await addItem(order.id, { productId: product.id, quantity: 1 });
      setOrder(updated);
      toast.success(`${product.name} adicionado`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erro');
    }
  };

  const handleRemoveItem = async (itemId: number) => {
    if (!order) return;
    try {
      const updated = await removeItem(order.id, itemId);
      setOrder(updated);
      toast.success('Item removido');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erro');
    }
  };

  const handleRequestPayment = async () => {
    if (!order) return;
    try {
      await requestPayment(order.id);
      toast.success('Comanda enviada para o caixa!');
      navigate('/tables');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erro');
    }
  };

  const handleConfirmPayment = async () => {
    if (!order) return;
    try {
      await confirmPayment(order.id);
      toast.success('Pagamento confirmado! Mesa liberada.');
      navigate('/tables');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erro');
    }
  };

  const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const filteredProducts = products.filter(p => p.category?.id === activeCategory);
  const canEdit = order?.status === 'ABERTA';
  const canRequestPayment = canEdit && currentUser?.role !== 'CAIXA';
  const canConfirmPayment = order?.status === 'AGUARDANDO_PAGAMENTO' && (currentUser?.role === 'CAIXA' || currentUser?.role === 'ADMIN');

  if (loadingOrder) return <p className="text-white/30 animate-pulse">Carregando comanda...</p>;

  if (!order) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4">
      <p className="text-white/40">Nenhuma comanda aberta para esta mesa.</p>
      <button onClick={() => navigate('/tables')} className="text-brand-400 hover:text-brand-300 flex items-center gap-2 text-sm">
        <ArrowLeft size={16} /> Voltar para mesas
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/tables')} className="p-2 text-white/30 hover:text-white/80 hover:bg-white/5 rounded-xl transition-colors">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Mesa {order.table?.number}</h1>
          <p className="text-white/40 text-sm">Comanda #{order.id} · {new Date(order.createdAt).toLocaleTimeString('pt-BR')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Comanda */}
        <div className="lg:col-span-2 bg-[#141414] border border-white/5 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-white">Itens</h2>
            {canEdit && (
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-1.5 text-xs bg-brand-500/15 hover:bg-brand-500/25 text-brand-400 px-3 py-1.5 rounded-lg transition-colors"
              >
                <Plus size={13} /> Adicionar
              </button>
            )}
          </div>

          {order.items.length === 0 ? (
            <p className="text-white/30 text-sm py-4 text-center">Nenhum item na comanda.</p>
          ) : (
            <div className="space-y-2">
              {order.items.map(item => (
                <div key={item.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <div>
                    <p className="text-white text-sm font-medium">{item.productName}</p>
                    <p className="text-white/30 text-xs">{item.quantity}x {fmt(item.unitPrice)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-white/70 text-sm">{fmt(Number(item.quantity) * Number(item.unitPrice))}</span>
                    {canEdit && (
                      <button onClick={() => handleRemoveItem(item.id)} className="text-white/20 hover:text-red-400 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-white/10 flex justify-between items-center">
            <span className="text-white/40 text-sm">Total</span>
            <span className="font-display text-2xl font-bold text-white">{fmt(order.total)}</span>
          </div>

          {canRequestPayment && order.items.length > 0 && (
            <button
              onClick={handleRequestPayment}
              className="w-full flex items-center justify-center gap-2 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 py-3 rounded-xl font-medium transition-colors"
            >
              <CreditCard size={16} /> Solicitar Fechamento
            </button>
          )}

          {canConfirmPayment && (
            <button
              onClick={handleConfirmPayment}
              className="w-full flex items-center justify-center gap-2 bg-green-500/15 hover:bg-green-500/25 text-green-300 border border-green-500/30 py-3 rounded-xl font-medium transition-colors"
            >
              <CheckCircle size={16} /> Confirmar Pagamento
            </button>
          )}

          {order.status === 'AGUARDANDO_PAGAMENTO' && currentUser?.role === 'GARCOM' && (
            <div className="text-center text-amber-400/60 text-xs py-2">
              ⏳ Aguardando o caixa confirmar pagamento
            </div>
          )}
        </div>

        {/* Cardápio inline */}
        {showMenu && canEdit && (
          <div className="lg:col-span-3 bg-[#141414] border border-white/5 rounded-2xl p-6 space-y-4">
            <h2 className="font-display font-bold text-white">Cardápio</h2>

            {/* Category tabs */}
            <div className="flex gap-2 flex-wrap">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    activeCategory === cat.id
                      ? 'bg-brand-500 text-white'
                      : 'bg-white/5 text-white/50 hover:bg-white/10'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredProducts.map(product => (
                <button
                  key={product.id}
                  onClick={() => handleAddItem(product)}
                  className="flex items-center justify-between p-4 bg-[#1a1a1a] hover:bg-white/5 border border-white/5 hover:border-brand-500/30 rounded-xl transition-all text-left group"
                >
                  <div>
                    <p className="text-white text-sm font-medium group-hover:text-brand-300 transition-colors">{product.name}</p>
                    <p className="text-white/40 text-xs mt-0.5">{product.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                  </div>
                  <Plus size={18} className="text-white/20 group-hover:text-brand-400 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
