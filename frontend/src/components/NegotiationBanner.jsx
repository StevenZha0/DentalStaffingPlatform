// This file is generated with cursor.

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { getSocket } from '../utils/socket';
import './NegotiationBanner.css';

export default function NegotiationBanner({ negotiationPath }) {
  const navigate = useNavigate();
  const [neg, setNeg] = useState(null);
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timer = null;

    async function check() {
      try {
        const data = await api.get('/negotiations/me');
        if (!cancelled) setNeg(data);
      } catch {
        if (!cancelled) setNeg(null);
      }
    }

    check();
    timer = setInterval(check, 15000);

    const sock = getSocket();
    if (sock) {
      sock.on('negotiation:started', () => check());
    }

    return () => {
      cancelled = true;
      clearInterval(timer);
      if (sock) sock.off('negotiation:started');
    };
  }, []);

  useEffect(() => {
    if (!neg?.expiresAt) { setRemaining(0); return; }
    function tick() {
      setRemaining(Math.max(0, Math.floor((new Date(neg.expiresAt).getTime() - Date.now()) / 1000)));
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [neg?.expiresAt]);

  if (!neg || neg.status !== 'active' || remaining <= 0) return null;

  const m = Math.floor(remaining / 60);
  const s = remaining % 60;
  const urgent = remaining <= 60;

  return (
    <div className={`neg-banner ${urgent ? 'neg-banner-urgent' : ''}`} role="alert">
      <div className="neg-banner-content">
        <span className="neg-banner-icon">⚡</span>
        <span className="neg-banner-text">
          Active negotiation — <strong>{m}:{String(s).padStart(2, '0')}</strong> remaining
        </span>
      </div>
      <button className="btn btn-primary btn-small" onClick={() => navigate(negotiationPath)}>
        Go to Negotiation
      </button>
    </div>
  );
}
