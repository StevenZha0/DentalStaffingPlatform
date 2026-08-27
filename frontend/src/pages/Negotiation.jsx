// This file is generated with cursor.

import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import { getSocket } from '../utils/socket';
import './Negotiation.css';

function useCountdown(expiresAt) {
  const [remaining, setRemaining] = useState(() => calcRemaining(expiresAt));

  useEffect(() => {
    setRemaining(calcRemaining(expiresAt));
    const id = setInterval(() => setRemaining(calcRemaining(expiresAt)), 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  return remaining;
}

function calcRemaining(expiresAt) {
  if (!expiresAt) return 0;
  return Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
}

function fmtCountdown(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function fmtTime(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export default function Negotiation({ role }) {
  const navigate = useNavigate();
  const [neg, setNeg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [deciding, setDeciding] = useState(false);
  const chatEndRef = useRef(null);
  const socketRef = useRef(null);

  const remaining = useCountdown(neg?.expiresAt);
  const expired = neg && remaining <= 0 && neg.status === 'active';

  const loadNegotiation = useCallback(async () => {
    try {
      const data = await api.get('/negotiations/me');
      setNeg(data);
      return data;
    } catch (err) {
      if (err.status === 404) {
        setNeg(null);
        setError('No active negotiation found.');
      } else {
        setError(err.message);
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    let detachListeners = null;

    loadNegotiation().then((data) => {
      if (cancelled || !data) return;
      const negId = data.id;
      const sock = getSocket();
      if (!sock) return;
      socketRef.current = sock;

      const onMsg = (msg) => {
        if (Number(msg?.negotiation_id) === Number(negId)) {
          setMessages((prev) => [...prev, msg]);
        }
      };
      const onStarted = () => loadNegotiation();
      const onError = (err) => {
        const s =
          typeof err === 'string'
            ? err
            : err?.message || err?.error || 'Socket error';
        setActionMsg(s);
      };
      const onReconnect = () => loadNegotiation();

      sock.on('negotiation:message', onMsg);
      sock.on('negotiation:started', onStarted);
      sock.on('negotiation:error', onError);
      sock.on('connect', onReconnect);

      detachListeners = () => {
        sock.off('negotiation:message', onMsg);
        sock.off('negotiation:started', onStarted);
        sock.off('negotiation:error', onError);
        sock.off('connect', onReconnect);
      };
    });

    return () => {
      cancelled = true;
      if (detachListeners) detachListeners();
    };
  }, [loadNegotiation]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function sendMessage(e) {
    e.preventDefault();
    if (!draft.trim() || !neg || !socketRef.current) return;
    socketRef.current.emit('negotiation:message', {
      negotiation_id: neg.id,
      text: draft.trim(),
    });
    setDraft('');
  }

  async function handleDecision(decision) {
    if (!neg) return;
    setDeciding(true);
    setActionMsg('');
    try {
      const res = await api.patch('/negotiations/me/decision', {
        decision,
        negotiation_id: neg.id,
      });
      setNeg((prev) => ({ ...prev, ...res }));
      if (res.status === 'success') {
        setActionMsg('Both sides accepted! The job has been filled.');
      } else if (res.status === 'failed') {
        setActionMsg('Negotiation declined.');
      } else {
        setActionMsg(decision === 'accept' ? 'You accepted. Waiting for the other party.' : 'You declined.');
      }
    } catch (err) {
      setActionMsg(err.message);
    } finally {
      setDeciding(false);
    }
  }

  const backPath = role === 'business' ? '/business/jobs' : '/user/interests';

  if (loading) return <div className="neg-status">Loading negotiation…</div>;
  if (error && !neg) {
    return (
      <div className="neg-page">
        <p className="neg-status">{error}</p>
        <button className="btn btn-secondary" onClick={() => navigate(backPath)}>
          Go Back
        </button>
      </div>
    );
  }
  if (!neg) return null;

  const myDecision = role === 'regular'
    ? neg.decisions?.candidate
    : neg.decisions?.business;
  const theirDecision = role === 'regular'
    ? neg.decisions?.business
    : neg.decisions?.candidate;
  const counterpartyLabel = role === 'regular'
    ? neg.job?.business?.business_name
    : `${neg.user?.first_name} ${neg.user?.last_name}`;

  const isActive = neg.status === 'active' && !expired;
  const isSuccess = neg.status === 'success';
  const isFailed = neg.status === 'failed' || expired;

  const urgencyClass = remaining <= 60 ? 'neg-timer-critical' : remaining <= 300 ? 'neg-timer-warning' : '';

  const tokenUser = api.getUserFromToken();
  const myId = tokenUser?.id;

  return (
    <div className="neg-page">
      <button className="back-link" onClick={() => navigate(backPath)}>← Back</button>

      {/* Header */}
      <div className="neg-header">
        <h1 className="neg-title">Negotiation</h1>
        <div className="neg-header-badges">
          {isActive && <span className="badge badge-success">Active</span>}
          {isSuccess && <span className="badge badge-info">Accepted</span>}
          {isFailed && <span className="badge badge-danger">{expired ? 'Expired' : 'Declined'}</span>}
        </div>
      </div>

      {actionMsg && <p className="neg-action-msg">{actionMsg}</p>}

      {/* Timer */}
      {isActive && (
        <div className={`neg-timer ${urgencyClass}`}>
          <span className="neg-timer-label">Time remaining</span>
          <span className="neg-timer-value">{fmtCountdown(remaining)}</span>
        </div>
      )}
      {expired && (
        <div className="neg-timer neg-timer-critical">
          <span className="neg-timer-label">Expired</span>
          <span className="neg-timer-value">0:00</span>
        </div>
      )}

      {/* Negotiation info */}
      <div className="neg-info-grid">
        <div className="neg-info-item">
          <span className="neg-label">Negotiating with</span>
          <span className="neg-value">{counterpartyLabel}</span>
        </div>
        <div className="neg-info-item">
          <span className="neg-label">Position</span>
          <span className="neg-value">{neg.job?.position_type?.name}</span>
        </div>
        <div className="neg-info-item">
          <span className="neg-label">Salary</span>
          <span className="neg-value">${neg.job?.salary_min}–${neg.job?.salary_max}/hr</span>
        </div>
        <div className="neg-info-item">
          <span className="neg-label">Work window</span>
          <span className="neg-value">{fmtTime(neg.job?.start_time)} — {fmtTime(neg.job?.end_time)}</span>
        </div>
      </div>

      {/* Decision status */}
      <div className="neg-decisions">
        <div className={`neg-decision-card ${myDecision === 'accept' ? 'accepted' : myDecision === 'decline' ? 'declined' : ''}`}>
          <span className="neg-decision-who">Your decision</span>
          <span className="neg-decision-status">
            {myDecision === 'accept' ? 'Accepted' : myDecision === 'decline' ? 'Declined' : 'Pending'}
          </span>
        </div>
        <div className={`neg-decision-card ${theirDecision === 'accept' ? 'accepted' : theirDecision === 'decline' ? 'declined' : ''}`}>
          <span className="neg-decision-who">Their decision</span>
          <span className="neg-decision-status">
            {theirDecision === 'accept' ? 'Accepted' : theirDecision === 'decline' ? 'Declined' : 'Pending'}
          </span>
        </div>
      </div>

      {/* Accept / Decline buttons */}
      {isActive && !myDecision && (
        <div className="neg-actions">
          <button className="btn btn-primary" onClick={() => handleDecision('accept')} disabled={deciding}>
            {deciding ? 'Submitting…' : 'Accept'}
          </button>
          <button className="btn btn-danger-outline" onClick={() => handleDecision('decline')} disabled={deciding}>
            {deciding ? 'Submitting…' : 'Decline'}
          </button>
        </div>
      )}

      {/* Chat */}
      <div className="neg-chat-section">
        <h2 className="neg-chat-title">Messages</h2>
        <div className="neg-chat-log">
          {messages.length === 0 && (
            <p className="neg-chat-empty">No messages yet. Start the conversation below.</p>
          )}
          {messages.map((msg, i) => {
            const isMine = Number(msg.sender?.id) === Number(myId);
            return (
              <div key={i} className={`neg-chat-bubble ${isMine ? 'mine' : 'theirs'}`}>
                <span className="neg-chat-sender">
                  {isMine ? 'You' : (msg.sender?.role === 'business' ? 'Business' : 'Candidate')}
                </span>
                <span className="neg-chat-text">{msg.text}</span>
                <span className="neg-chat-time">
                  {new Date(msg.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {isActive && (
          <form className="neg-chat-form" onSubmit={sendMessage}>
            <input
              className="neg-chat-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type a message…"
              disabled={!isActive}
            />
            <button type="submit" className="btn btn-primary btn-small" disabled={!draft.trim()}>
              Send
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
