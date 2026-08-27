// This file is generated with cursor.

import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import './MyInterests.css';

const LIMIT = 5;

export default function MyInterests() {
  const navigate = useNavigate();
  const [interests, setInterests] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/users/me/interests', {
        query: { page: p, limit: LIMIT },
      });
      setInterests(res.results || []);
      setCount(typeof res.count === 'number' ? res.count : 0);
      setPage(p);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function formatWaitTime(seconds) {
    if (seconds >= 60) {
      const mins = Math.ceil(seconds / 60);
      return `~${mins} minute${mins > 1 ? 's' : ''}`;
    }
    return `~${seconds} second${seconds !== 1 ? 's' : ''}`;
  }

  async function startNegotiation(interestId) {
    setActionMsg('');
    try {
      await api.post('/negotiations', { interest_id: interestId });
      setActionMsg('Negotiation started! Redirecting…');
      setTimeout(() => navigate('/user/negotiation'), 1500);
    } catch (err) {
      if (err.status === 409 && err.data?.estimated_wait_seconds != null) {
        const wait = err.data.estimated_wait_seconds;
        setActionMsg(
          `Cannot start negotiation — one of the parties is in an ongoing negotiation. Estimated wait time: ${formatWaitTime(wait)}.`
        );
      } else {
        setActionMsg(err.message);
      }
    }
  }

  function fmtTime(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  }

  const totalPages = Math.max(1, Math.ceil(count / LIMIT));

  return (
    <div className="my-interests-page">
      <h1 className="mi-title">My Interests</h1>
      <p className="mi-lead">
        Jobs you've expressed interest in. When mutual interest is reached, you
        can start a negotiation.
      </p>

      {actionMsg && <p className="mi-action-msg">{actionMsg}</p>}
      {error && <p className="mi-error">{error}</p>}

      {loading ? (
        <p className="mi-loading">Loading…</p>
      ) : interests.length === 0 ? (
        <p className="mi-empty">
          You haven't expressed interest in any jobs yet.{' '}
          <button
            className="inline-link"
            onClick={() => navigate('/user/jobs')}
          >
            Browse jobs →
          </button>
        </p>
      ) : (
        <>
          <div className="mi-list">
            {interests.map((item) => {
              const job = item.job;
              return (
                <article key={item.interest_id} className="mi-card">
                  <div className="mi-card-main" onClick={() => navigate(`/user/jobs/${job.id}`)}>
                    <div className="mi-card-top">
                      <span className="mi-card-position">
                        {job.position_type?.name}
                      </span>
                      <div className="mi-card-badges">
                        {item.mutual && (
                          <span className="badge badge-success">Mutual Interest</span>
                        )}
                        <span className={`badge ${job.status === 'open' ? 'badge-info' : 'badge-muted'}`}>
                          {job.status}
                        </span>
                      </div>
                    </div>
                    <span className="mi-card-business">
                      {job.business?.business_name}
                    </span>
                    <div className="mi-card-details">
                      <span className="mi-detail">
                        ${job.salary_min}–${job.salary_max}/hr
                      </span>
                      <span className="mi-detail">
                        {fmtTime(job.start_time)} — {fmtTime(job.end_time)}
                      </span>
                    </div>
                  </div>

                  {item.mutual && job.status === 'open' && (
                    <div className="mi-card-action">
                      <button
                        className="btn btn-primary btn-small"
                        onClick={() => startNegotiation(item.interest_id)}
                      >
                        Start Negotiation
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <div className="pagination">
            <button className="btn btn-secondary btn-small" disabled={page <= 1} onClick={() => load(page - 1)}>Prev</button>
            <span className="pagination-status">Page {page} of {totalPages} ({count} total)</span>
            <button className="btn btn-secondary btn-small" disabled={page >= totalPages} onClick={() => load(page + 1)}>Next</button>
          </div>
        </>
      )}
    </div>
  );
}
