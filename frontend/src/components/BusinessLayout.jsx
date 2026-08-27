// This file is generated with cursor.

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import NegotiationBanner from './NegotiationBanner';
import './BusinessLayout.css';

export default function BusinessLayout() {
  const navigate = useNavigate();
  const [bizName, setBizName] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const tokenUser = api.getUserFromToken();
    if (!tokenUser) {
      navigate('/login', { replace: true });
      return;
    }
    api.get('/businesses/me')
      .then((b) => setBizName(b.business_name))
      .catch(() => navigate('/login', { replace: true }));
  }, [navigate]);

  function handleLogout() {
    api.setToken(null);
    navigate('/login', { replace: true });
  }

  const links = [
    { to: '/business/profile', label: 'Profile' },
    { to: '/business/jobs', label: 'My Jobs' },
    { to: '/business/negotiation', label: 'Negotiation' },
  ];

  return (
    <div className="biz-shell">
      <header className="biz-header">
        <button className="brand" onClick={() => navigate('/')} type="button">
          TempStaffing
        </button>
        <button
          className="biz-sidebar-toggle btn btn-ghost"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
        <div className="biz-header-right">
          {bizName && <span className="biz-header-name">{bizName}</span>}
          <button className="btn btn-ghost" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      <div className="biz-body">
        <nav className={`biz-sidebar${menuOpen ? ' open' : ''}`}>
          <div className="biz-nav">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/business/profile'}
                className={({ isActive }) =>
                  `biz-nav-link${isActive ? ' active' : ''}`
                }
                onClick={() => setMenuOpen(false)}
              >
                {l.label}
              </NavLink>
            ))}
          </div>
          <button className="biz-nav-link biz-logout-link" onClick={handleLogout}>
            Log out
          </button>
        </nav>

        <main className="biz-content">
          <NegotiationBanner negotiationPath="/business/negotiation" />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
