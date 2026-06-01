import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, UtensilsCrossed, ClipboardList, BookOpen, Users, LogOut } from 'lucide-react';
import { useUser } from '../contexts/UserContext';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', roles: ['ADMIN'] },
  { to: '/tables', icon: UtensilsCrossed, label: 'Mesas', roles: ['ADMIN', 'GARCOM', 'CAIXA'] },
  { to: '/orders', icon: ClipboardList, label: 'Comandas', roles: ['ADMIN', 'CAIXA'] },
  { to: '/menu', icon: BookOpen, label: 'Cardápio', roles: ['ADMIN'] },
  { to: '/users', icon: Users, label: 'Usuários', roles: ['ADMIN'] },
];

const roleColors: Record<string, string> = {
  ADMIN: 'bg-brand-500 text-white',
  GARCOM: 'bg-blue-500 text-white',
  CAIXA: 'bg-emerald-500 text-white',
};

const roleLabels: Record<string, string> = {
  ADMIN: 'Admin',
  GARCOM: 'Garçom',
  CAIXA: 'Caixa',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  const { currentUser, setCurrentUser } = useUser();
  const navigate = useNavigate();

  const visibleItems = navItems.filter(
    item => currentUser && item.roles.includes(currentUser.role)
  );

  return (
    <div className="flex h-screen bg-[#0f0f0f] overflow-hidden">
      <aside className="w-60 flex flex-col bg-[#141414] border-r border-white/5">
        <div className="px-6 pt-8 pb-6 border-b border-white/5">
          <span className="font-display text-xl font-bold text-brand-500 tracking-tight">🍺 Comanda</span>
          <span className="font-display text-xl font-bold text-white tracking-tight"> Digital</span>
        </div>

        <div className="px-4 py-4 border-b border-white/5">
          <div className="flex items-center gap-3 bg-white/5 rounded-xl px-3 py-3">
            <div className="w-8 h-8 rounded-lg bg-brand-500/20 flex items-center justify-center text-brand-500 font-display font-bold text-sm">
              {currentUser?.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{currentUser?.name}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColors[currentUser?.role || 'GARCOM']}`}>
                {roleLabels[currentUser?.role || 'GARCOM']}
              </span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {visibleItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive ? 'bg-brand-500 text-white' : 'text-white/50 hover:text-white hover:bg-white/5'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-white/5">
          <button
            onClick={() => { setCurrentUser(null); navigate('/'); }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/40 hover:text-white hover:bg-white/5 transition-all"
          >
            <LogOut size={18} />
            Trocar usuário
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
