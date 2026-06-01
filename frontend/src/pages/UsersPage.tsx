import { useEffect, useState } from 'react';
import { Plus, X, Check, UserX, UserCheck } from 'lucide-react';
import { getUsers, createUser, updateUser, deleteUser } from '../services/api';
import { User, UserRole } from '../types';
import { useUser } from '../contexts/UserContext';
import toast from 'react-hot-toast';

const roleConfig: Record<UserRole, { label: string; badge: string }> = {
  ADMIN:  { label: 'Administrador', badge: 'bg-brand-500/20 text-brand-400' },
  GARCOM: { label: 'Garçom',        badge: 'bg-blue-500/20 text-blue-400' },
  CAIXA:  { label: 'Caixa',         badge: 'bg-emerald-500/20 text-emerald-400' },
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', role: 'GARCOM' as UserRole });
  const { currentUser } = useUser();

  const load = () => getUsers().then(setUsers).catch(() => toast.error('Erro ao carregar usuários'));

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.name.trim()) { toast.error('Informe o nome'); return; }
    await createUser(form);
    toast.success('Usuário criado!');
    setShowForm(false);
    setForm({ name: '', role: 'GARCOM' });
    load();
  };

  const handleToggleActive = async (user: User) => {
    if (user.id === currentUser?.id) { toast.error('Você não pode desativar a si mesmo'); return; }
    await updateUser(user.id, { isActive: !user.isActive });
    toast.success(user.isActive ? 'Usuário desativado' : 'Usuário ativado');
    load();
  };

  const active = users.filter(u => u.isActive);
  const inactive = users.filter(u => !u.isActive);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Usuários</h1>
          <p className="text-white/40 mt-1">{active.length} ativo{active.length !== 1 ? 's' : ''}</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-brand-500 hover:bg-brand-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
        >
          <Plus size={16} /> Novo usuário
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-[#141414] border border-brand-500/30 rounded-2xl p-5 space-y-4">
          <h3 className="font-display font-bold text-white">Novo usuário</h3>
          <div className="flex gap-3 flex-wrap">
            <input
              type="text"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
              placeholder="Nome completo"
              className="flex-1 min-w-48 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/20 outline-none focus:border-brand-500/50"
            />
            <select
              value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value as UserRole })}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm outline-none focus:border-brand-500/50"
            >
              <option value="GARCOM">Garçom</option>
              <option value="CAIXA">Caixa</option>
              <option value="ADMIN">Admin</option>
            </select>
            <button onClick={handleCreate} className="flex items-center gap-1.5 bg-brand-500 hover:bg-brand-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
              <Check size={15} /> Salvar
            </button>
            <button onClick={() => setShowForm(false)} className="p-2.5 bg-white/5 hover:bg-white/10 text-white/50 rounded-xl transition-colors">
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Active users */}
      <div className="space-y-3">
        {active.map(user => (
          <div key={user.id} className="flex items-center justify-between bg-[#141414] border border-white/5 rounded-2xl px-5 py-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-400 font-display font-bold">
                {user.name.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-white font-medium">{user.name}</p>
                  {user.id === currentUser?.id && (
                    <span className="text-xs px-2 py-0.5 bg-white/5 text-white/30 rounded-full">você</span>
                  )}
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleConfig[user.role].badge}`}>
                  {roleConfig[user.role].label}
                </span>
              </div>
            </div>
            {user.id !== currentUser?.id && (
              <button
                onClick={() => handleToggleActive(user)}
                className="flex items-center gap-1.5 text-xs px-3 py-2 bg-white/5 hover:bg-red-500/10 text-white/40 hover:text-red-400 rounded-xl transition-colors"
              >
                <UserX size={13} /> Desativar
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Inactive users */}
      {inactive.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-white/30 text-sm font-medium uppercase tracking-wider">Inativos</h2>
          {inactive.map(user => (
            <div key={user.id} className="flex items-center justify-between bg-[#141414] border border-white/5 rounded-2xl px-5 py-4 opacity-50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-white/30 font-display font-bold">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <p className="text-white/50 font-medium">{user.name}</p>
                  <span className="text-xs px-2 py-0.5 bg-white/5 text-white/20 rounded-full">
                    {roleConfig[user.role].label}
                  </span>
                </div>
              </div>
              <button
                onClick={() => handleToggleActive(user)}
                className="flex items-center gap-1.5 text-xs px-3 py-2 bg-white/5 hover:bg-green-500/10 text-white/30 hover:text-green-400 rounded-xl transition-colors"
              >
                <UserCheck size={13} /> Reativar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
