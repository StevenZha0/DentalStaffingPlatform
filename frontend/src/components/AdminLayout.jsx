// This file is generated with cursor.

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import './AdminLayout.css';

export default function AdminLayout() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const tokenUser = api.getUserFromToken();
    if (!tokenUser) {
      navigate('/login', { replace: true });
      return;
    }

    api.get('/users')
      .catch(() => navigate('/login', { replace: true }));
  }, [navigate]);

  function handleLogout() {
    api.setToken(null);
    navigate('/login', { replace: true });
  }

  const links = [
    { to: '/admin/users', label: 'Regular Users' },
    { to: '/admin/businesses', label: 'Businesses' },
    { to: '/admin/position-types', label: 'Position Types' },
    { to: '/admin/qualifications', label: 'Qualification Queue' },
    { to: '/admin/system-config', label: 'System Config' },
  ];

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <button className="brand" onClick={() => navigate('/')} type="button">
          TempStaffing
        </button>
        <button
          className="admin-sidebar-toggle btn btn-ghost"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
        <div className="admin-header-right">
          <span className="admin-header-name">Admin</span>
          <button className="btn btn-ghost" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      <div className="admin-body">
        <nav className={`admin-sidebar${menuOpen ? ' open' : ''}`}>
          <div className="admin-nav">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/admin/users'}
                className={({ isActive }) =>
                  `admin-nav-link${isActive ? ' active' : ''}`
                }
                onClick={() => setMenuOpen(false)}
              >
                {l.label}
              </NavLink>
            ))}
          </div>
          <button className="admin-nav-link admin-logout-link" onClick={handleLogout}>
            Log out
          </button>
        </nav>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
