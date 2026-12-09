import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export type NavItem = { to: string; label: string; end?: boolean };

type AppShellProps = {
  nav: NavItem[];
  product: string;
};

export default function AppShell({ nav, product }: AppShellProps) {
  const { session, signOut } = useAuth();
  const initials = (session?.name ?? '?')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <span className="logo-mark" aria-hidden="true">
            V
          </span>
          <span className="sidebar__brand-text">
            <b>VeraPay</b>
            <span>{product}</span>
          </span>
        </div>

        <nav className="sidebar__nav" aria-label="Main">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `navlink${isActive ? ' navlink--active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__foot">
          <div className="who">
            <span className="who__avatar">{initials}</span>
            <span className="who__text">
              <b>{session?.name ?? 'Signed out'}</b>
              <span>{session?.email}</span>
            </span>
          </div>
          <button type="button" className="btn btn--ghost btn--block" onClick={signOut}>
            Sign out
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <span className="topbar__product">{product}</span>
          <div className="topbar__right">
            <span className="chip chip--warn">Demo data</span>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
