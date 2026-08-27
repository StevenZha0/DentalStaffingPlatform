// This file is generated with cursor.

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import NegotiationBanner from './NegotiationBanner';
import './RegularLayout.css';

export default function RegularLayout() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const tokenUser = api.getUserFromToken();
    if (!tokenUser) {
      navigate('/login', { replace: true });
      return;
    }
    api.get('/users/me')
      .then((u) => setUserName(`${u.first_name} ${u.last_name}`))
      .catch(() => navigate('/login', { replace: true }));
  }, [navigate]);

  function handleLogout() {
    api.setToken(null);
    navigate('/login', { replace: true });
  }

  const links = [
    { to: '/user/profile', label: 'Profile' },
    { to: '/user/qualifications', label: 'Qualifications' },
    { to: '/user/jobs', label: 'Browse Jobs' },
    { to: '/user/invitations', label: 'Invitations' },
    { to: '/user/interests', label: 'My Interests' },
    { to: '/user/my-jobs', label: 'My Jobs' },
    { to: '/user/negotiation', label: 'Negotiation' },
  ];

  return (
    <div className="regular-shell">
      <header className="regular-header">
        <button className="brand" onClick={() => navigate('/')} type="button">
          TempStaffing
        </button>
        <button
          className="sidebar-toggle btn btn-ghost"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
        <div className="regular-header-right">
          {userName && <span className="regular-user-name">{userName}</span>}
          <button className="btn btn-ghost" onClick={handleLogout}>Log out</button>
        </div>
      </header>

      <div className="regular-body">
        <nav className={`regular-sidebar${menuOpen ? ' open' : ''}`}>
          <div className="regular-nav">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/user/profile'}
                className={({ isActive }) =>
                  `regular-nav-link${isActive ? ' active' : ''}`
                }
                onClick={() => setMenuOpen(false)}
              >
                {l.label}
              </NavLink>
            ))}
          </div>
          <button className="regular-nav-link logout-link" onClick={handleLogout}>
            Log out
          </button>
        </nav>

        <main className="regular-content">
          <NegotiationBanner negotiationPath="/user/negotiation" />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
