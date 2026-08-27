// This file is generated with cursor.

import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import './Invitations.css';

const LIMIT = 5;

export default function Invitations() {
  const navigate = useNavigate();
  const [invitations, setInvitations] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/users/me/invitations', {
        query: { page: p, limit: LIMIT },
      });
      setInvitations(res.results || []);
      setCount(typeof res.count === 'number' ? res.count : 0);
      setPage(p);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  function fmtTime(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  }

  const totalPages = Math.max(1, Math.ceil(count / LIMIT));

  return (
    <div className="invitations-page">
      <h1 className="inv-title">Invitations</h1>
      <p className="inv-lead">
        Businesses have invited you to express interest in these jobs.
      </p>

      {error && <p className="inv-error">{error}</p>}

      {loading ? (
        <p className="inv-loading">Loading invitations…</p>
      ) : invitations.length === 0 ? (
        <p className="inv-empty">No invitations right now.</p>
      ) : (
        <>
          <div className="inv-list">
            {invitations.map((job) => (
              <article
                key={job.id}
                className="inv-card"
                onClick={() => navigate(`/user/jobs/${job.id}`)}
              >
                <div className="inv-card-top">
                  <span className="inv-card-position">
                    {job.position_type?.name}
                  </span>
                  <span className={`badge ${job.status === 'open' ? 'badge-success' : 'badge-muted'}`}>
                    {job.status}
                  </span>
                </div>
                <span className="inv-card-business">
                  {job.business?.business_name}
                </span>
                <div className="inv-card-details">
                  <span className="inv-detail">
                    ${job.salary_min}–${job.salary_max}/hr
                  </span>
                  <span className="inv-detail">
                    {fmtTime(job.start_time)} — {fmtTime(job.end_time)}
                  </span>
                </div>
              </article>
            ))}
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
