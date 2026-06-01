import { useEffect, useState } from 'react';
import { getUsers } from '../services/api';
import { useUser } from '../contexts/UserContext';
import { User } from '../types';
import toast from 'react-hot-toast';

const roleColors: Record<string, string> = {
  ADMIN: 'from-amber-500/20 to-orange-600/10 border-amber-500/30 hover:border-amber-500/60',
  GARCOM: 'from-blue-500/20 to-blue-600/10 border-blue-500/30 hover:border-blue-500/60',
  CAIXA: 'from-green-500/20 to-green-600/10 border-green-500/30 hover:border-green-500/60',
};

const roleLabel: Record<string, string> = {
  ADMIN: '👑 Administrador',
  GARCOM: '🍽️ Garçom',
  CAIXA: '💳 Caixa',
};

export default function SelectUserPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { setCurrentUser } = useUser();

  useEffect(() => {
    getUsers()
      .then(data => setUsers(data.filter((u: User) => u.isActive)))
      .catch(() => toast.error('Erro ao carregar usuários'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex flex-col items-center justify-center px-6">
      <div className="mb-12 text-center">
        <h1 className="font-display text-5xl font-bold text-white mb-2">🍺 Comanda</h1>
        <p className="text-white/40 text-lg">Quem está operando agora?</p>
      </div>

      {loading ? (
        <p className="text-white/30 animate-pulse">Carregando usuários...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-2xl">
          {users.map(user => (
            <button
              key={user.id}
              onClick={() => setCurrentUser(user)}
              className={`bg-gradient-to-br ${roleColors[user.role]} border rounded-2xl p-6 text-left transition-all duration-200 hover:scale-105 hover:shadow-xl`}
            >
              <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-2xl font-bold text-white mb-4">
                {user.name[0]}
              </div>
              <p className="text-white font-semibold text-lg">{user.name}</p>
              <p className="text-white/40 text-sm mt-1">{roleLabel[user.role]}</p>
            </button>
          ))}
        </div>
      )}

      {!loading && users.length === 0 && (
        <p className="text-white/30 mt-4">Nenhum usuário encontrado. Verifique o backend.</p>
      )}
    </div>
  );
}
