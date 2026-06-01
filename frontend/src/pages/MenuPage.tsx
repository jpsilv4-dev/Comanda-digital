import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react';
import {
  getCategories, createCategory, deleteCategory,
  getProducts, createProduct, updateProduct, deleteProduct
} from '../services/api';
import { Category, Product } from '../types';
import toast from 'react-hot-toast';

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState({ name: '', price: '', categoryId: '' });

  const loadAll = async () => {
    const [cats, prods] = await Promise.all([getCategories(), getProducts()]);
    setCategories(cats);
    setProducts(prods);
    if (!activeCategory && cats.length > 0) setActiveCategory(cats[0].id);
  };

  useEffect(() => { loadAll(); }, []);

  const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  // Categories
  const handleAddCategory = async () => {
    if (!newCatName.trim()) return;
    await createCategory({ name: newCatName.trim() });
    toast.success('Categoria criada!');
    setNewCatName('');
    loadAll();
  };

  const handleDeleteCategory = async (id: number) => {
    if (!confirm('Remover esta categoria e todos os seus produtos?')) return;
    await deleteCategory(id).catch(err => toast.error(err.response?.data?.message || 'Erro'));
    toast.success('Categoria removida');
    if (activeCategory === id) setActiveCategory(null);
    loadAll();
  };

  // Products
  const openNewProduct = () => {
    setEditingProduct(null);
    setForm({ name: '', price: '', categoryId: activeCategory?.toString() || '' });
    setShowProductForm(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(product);
    setForm({ name: product.name, price: product.price.toString(), categoryId: product.categoryId.toString() });
    setShowProductForm(true);
  };

  const handleSaveProduct = async () => {
    if (!form.name.trim() || !form.price || !form.categoryId) {
      toast.error('Preencha todos os campos');
      return;
    }
    const data = { name: form.name.trim(), price: parseFloat(form.price), categoryId: parseInt(form.categoryId) };
    if (editingProduct) {
      await updateProduct(editingProduct.id, data);
      toast.success('Produto atualizado!');
    } else {
      await createProduct(data);
      toast.success('Produto criado!');
    }
    setShowProductForm(false);
    loadAll();
  };

  const handleToggleActive = async (product: Product) => {
    await updateProduct(product.id, { isActive: !product.isActive });
    toast.success(product.isActive ? 'Produto desativado' : 'Produto ativado');
    loadAll();
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm('Remover este produto?')) return;
    await deleteProduct(id);
    toast.success('Produto removido');
    loadAll();
  };

  const filteredProducts = products.filter(p => p.categoryId === activeCategory);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Cardápio</h1>
        <p className="text-white/40 mt-1">Gerencie categorias e produtos</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* Categories sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-[#141414] border border-white/5 rounded-2xl p-4 space-y-3">
            <h2 className="font-display font-bold text-white text-sm uppercase tracking-wider">Categorias</h2>
            <div className="space-y-1">
              {categories.map(cat => (
                <div
                  key={cat.id}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer transition-colors ${
                    activeCategory === cat.id ? 'bg-brand-500 text-white' : 'text-white/50 hover:bg-white/5 hover:text-white'
                  }`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  <span className="text-sm font-medium">{cat.name}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteCategory(cat.id); }}
                    className={`p-1 rounded transition-colors ${activeCategory === cat.id ? 'hover:bg-white/20 text-white/70' : 'hover:text-red-400 text-white/20'}`}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>

            {/* Add category */}
            <div className="flex gap-2 pt-2 border-t border-white/5">
              <input
                type="text"
                value={newCatName}
                onChange={e => setNewCatName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
                placeholder="Nova categoria..."
                className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-xs placeholder-white/20 outline-none focus:border-brand-500/50"
              />
              <button
                onClick={handleAddCategory}
                className="p-2 bg-brand-500/20 hover:bg-brand-500/30 text-brand-400 rounded-lg transition-colors"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Products */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-white/40 text-sm">
              {filteredProducts.length} produto{filteredProducts.length !== 1 ? 's' : ''} nesta categoria
            </p>
            {activeCategory && (
              <button
                onClick={openNewProduct}
                className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
              >
                <Plus size={15} /> Novo produto
              </button>
            )}
          </div>

          {/* Product form */}
          {showProductForm && (
            <div className="bg-[#141414] border border-brand-500/30 rounded-2xl p-5 space-y-4">
              <h3 className="font-display font-bold text-white">{editingProduct ? 'Editar produto' : 'Novo produto'}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="Nome do produto"
                  className="sm:col-span-2 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/20 outline-none focus:border-brand-500/50"
                />
                <input
                  type="number"
                  value={form.price}
                  onChange={e => setForm({ ...form, price: e.target.value })}
                  placeholder="Preço (R$)"
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/20 outline-none focus:border-brand-500/50"
                />
                <select
                  value={form.categoryId}
                  onChange={e => setForm({ ...form, categoryId: e.target.value })}
                  className="sm:col-span-2 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-brand-500/50"
                >
                  <option value="">Selecionar categoria</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <div className="flex gap-2">
                  <button onClick={handleSaveProduct} className="flex-1 flex items-center justify-center gap-1 bg-brand-500 hover:bg-brand-600 text-white py-2.5 rounded-xl text-sm font-medium transition-colors">
                    <Check size={15} /> Salvar
                  </button>
                  <button onClick={() => setShowProductForm(false)} className="p-2.5 bg-white/5 hover:bg-white/10 text-white/50 rounded-xl transition-colors">
                    <X size={15} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Products grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {filteredProducts.length === 0 && (
              <p className="text-white/30 text-sm col-span-full py-8 text-center">
                Nenhum produto nesta categoria.
              </p>
            )}
            {filteredProducts.map(product => (
              <div
                key={product.id}
                className={`bg-[#141414] border rounded-2xl p-4 space-y-3 transition-all ${
                  product.isActive ? 'border-white/5' : 'border-white/5 opacity-50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-white font-medium text-sm">{product.name}</p>
                    <p className="text-brand-400 font-display font-bold text-lg mt-0.5">{fmt(product.price)}</p>
                  </div>
                  {!product.isActive && (
                    <span className="text-xs px-2 py-0.5 bg-white/5 text-white/30 rounded-full">Inativo</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditProduct(product)}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 bg-white/5 hover:bg-white/10 text-white/60 rounded-lg text-xs transition-colors"
                  >
                    <Pencil size={12} /> Editar
                  </button>
                  <button
                    onClick={() => handleToggleActive(product)}
                    className={`flex-1 py-1.5 rounded-lg text-xs transition-colors ${
                      product.isActive
                        ? 'bg-white/5 hover:bg-white/10 text-white/60'
                        : 'bg-green-500/15 hover:bg-green-500/25 text-green-400'
                    }`}
                  >
                    {product.isActive ? 'Desativar' : 'Ativar'}
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(product.id)}
                    className="p-1.5 bg-white/5 hover:bg-red-500/15 text-white/30 hover:text-red-400 rounded-lg transition-colors"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
