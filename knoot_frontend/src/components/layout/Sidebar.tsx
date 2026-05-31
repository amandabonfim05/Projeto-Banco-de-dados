import { NavLink, useNavigate } from 'react-router-dom'
import { Brain, Network, Map, LogOut, Plus, Search } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

const navItems = [
  { to: '/ideas',       icon: Brain,   label: 'Ideias' },
  { to: '/graph',       icon: Network, label: 'Grafo' },
  { to: '/roadmaps',    icon: Map,     label: 'Roadmaps' },
]

export default function Sidebar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col bg-ink-100 border-r border-paper/6 z-30">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-paper/6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-node rounded-lg flex items-center justify-center">
            <span className="font-display font-black text-ink text-sm">K</span>
          </div>
          <span className="font-display font-bold text-paper text-xl tracking-tight">knoot</span>
        </div>
        <p className="text-xs text-mist mt-1.5 font-body">Grafo de conhecimento</p>
      </div>

      {/* Quick actions */}
      <div className="px-4 py-4 border-b border-paper/6 space-y-1">
        <button
          onClick={() => navigate('/ideas/new')}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg bg-node text-ink font-display font-semibold text-sm hover:bg-node-dark transition-colors"
        >
          <Plus size={16} />
          Nova Ideia
        </button>
        <button
          onClick={() => navigate('/ideas?focus=search')}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-mist-light hover:bg-paper/5 hover:text-paper transition-colors text-sm font-body"
        >
          <Search size={15} />
          Buscar
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-body transition-all duration-150
               ${isActive
                 ? 'bg-paper/8 text-paper font-medium'
                 : 'text-mist-light hover:bg-paper/5 hover:text-paper'}`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="px-4 py-4 border-t border-paper/6">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg">
          <div className="w-7 h-7 rounded-full bg-node/20 border border-node/30 flex items-center justify-center">
            <span className="text-xs font-display font-bold text-node">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-body text-paper truncate">{user?.name}</p>
            <p className="text-xs text-mist truncate">{user?.email}</p>
          </div>
          <button onClick={handleLogout} className="text-mist hover:text-coral transition-colors" title="Sair">
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  )
}
