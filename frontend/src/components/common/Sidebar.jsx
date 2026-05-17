import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const employeeLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/goals', label: 'My Goals', icon: '🎯' },
  { to: '/checkins', label: 'Check-ins', icon: '✅' },
];

const managerLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/approvals', label: 'Approvals', icon: '✔️' },
  { to: '/team-checkins', label: 'Team Check-ins', icon: '👥' },
  { to: '/shared-goals', label: 'Shared Goals', icon: '🔗' },
  { to: '/reports', label: 'Reports', icon: '📈' },
];

const adminLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/admin/users', label: 'Users', icon: '👤' },
  { to: '/admin/cycles', label: 'Cycles', icon: '🔄' },
  { to: '/admin/escalations', label: 'Escalations', icon: '🚨' },
  { to: '/admin/audit', label: 'Audit Logs', icon: '🔍' },
  { to: '/shared-goals', label: 'Shared Goals', icon: '🔗' },
  { to: '/reports', label: 'Reports', icon: '📈' },
];

export default function Sidebar({ mobile = false, onClose }) {
  const { user, logout } = useAuth();

  const links =
    user?.role === 'ADMIN' ? adminLinks
    : user?.role === 'MANAGER' ? managerLinks
    : employeeLinks;

  const roleColor =
    user?.role === 'ADMIN' ? 'text-purple-400'
    : user?.role === 'MANAGER' ? 'text-amber-400'
    : 'text-brand-400';

  const roleBg =
    user?.role === 'ADMIN' ? 'bg-purple-500/10 border-purple-500/20'
    : user?.role === 'MANAGER' ? 'bg-amber-500/10 border-amber-500/20'
    : 'bg-brand-500/10 border-brand-500/20';

  return (
    <aside className={`flex flex-col h-full ${mobile ? '' : 'w-64'} bg-slate-900/95 border-r border-slate-700/50`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-700/50">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shadow-glow flex-shrink-0">
          <span className="text-white font-bold text-sm">AQ</span>
        </div>
        <div>
          <p className="font-bold text-white text-sm leading-none">AtomQuest</p>
          <p className="text-xs text-slate-400 mt-0.5">Goal Portal</p>
        </div>
        {mobile && (
          <button onClick={onClose} className="ml-auto text-slate-400 hover:text-white text-lg leading-none">✕</button>
        )}
      </div>

      {/* User card */}
      <div className={`mx-4 mt-4 p-3 rounded-xl border ${roleBg} flex items-center gap-3`}>
        <div className="w-9 h-9 rounded-lg bg-slate-700 flex items-center justify-center text-base font-bold text-white flex-shrink-0">
          {user?.name?.charAt(0)}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
          <p className={`text-xs font-medium ${roleColor}`}>{user?.role}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/dashboard'}
            onClick={onClose}
            className={({ isActive }) => isActive ? 'nav-link-active' : 'nav-link'}
          >
            <span className="text-base w-5 flex-shrink-0">{link.icon}</span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* How it works */}
      <div className="mx-4 mb-4 p-4 rounded-2xl border border-slate-700/50 bg-slate-950/80 text-slate-300">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-sm">ℹ️</span>
          <p className="text-xs font-semibold uppercase tracking-[0.2em]">How it works</p>
        </div>
        <ul className="space-y-2 text-[11px] leading-5">
          <li>🎯 Set goals and assign 100% weightage.</li>
          <li>✔️ Submit goals for manager approval.</li>
          <li>✅ Track quarterly check-ins.</li>
          <li>📈 Review reports and audit logs.</li>
        </ul>
      </div>

      {/* Bottom: Profile + Logout */}
      <div className="px-3 py-4 border-t border-slate-700/50 space-y-0.5">
        <NavLink
          to="/profile"
          onClick={onClose}
          className={({ isActive }) => isActive ? 'nav-link-active' : 'nav-link'}
        >
          <span className="text-base w-5">⚙️</span>
          <span>Profile</span>
        </NavLink>
        <button onClick={logout} className="nav-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
          <span className="text-base w-5">🚪</span>
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
