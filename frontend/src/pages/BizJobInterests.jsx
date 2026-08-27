// This file is generated with cursor.

import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../utils/api';
import './BizJobInterests.css';

const LIMIT = 5;

export default function BizJobInterests() {
  const { jobId } = useParams();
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
      const res = await api.get(`/jobs/${jobId}/interests`, {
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
  }, [jobId]);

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
      setTimeout(() => navigate('/business/negotiation'), 1500);
    } catch (err) {
      if (err.status === 409 && err.data?.estimated_wait_seconds != null) {
        const wait = err.data.estimated_wait_seconds;
        setActionMsg(
          `Cannot start negotiation — one of the parties is in an ongoing negotiation. Estimated wait time: ${formatWaitTime(wait)}.`
        );
      } else {
        setActionMsg(
          err.message ||
            'Could not start negotiation. Check that the candidate is available, recently active, and qualified for this job.'
        );
      }
    }
  }

  const totalPages = Math.max(1, Math.ceil(count / LIMIT));

  return (
    <div className="biz-job-interests-page">
      <button className="back-link" onClick={() => navigate(`/business/jobs/${jobId}`)}>
        ← Back to job
      </button>
      <h1 className="bzi-title">Interested Users</h1>
      <p className="bzi-lead">
        Regular users who have expressed interest in this job posting.
      </p>

      {actionMsg && <p className="bzi-action-msg">{actionMsg}</p>}
      {error && <p className="bzi-error">{error}</p>}

      {loading ? (
        <p className="bzi-status">Loading…</p>
      ) : interests.length === 0 ? (
        <p className="bzi-status">No users have expressed interest yet.</p>
      ) : (
        <>
          <div className="bzi-list">
            {interests.map((item) => (
              <div key={item.interest_id} className="bzi-card">
                <div
                  className="bzi-card-info"
                  onClick={() => navigate(`/business/jobs/${jobId}/candidates/${item.user.id}`)}
                >
                  <span className="bzi-card-name">
                    {item.user.first_name} {item.user.last_name}
                  </span>
                  <div className="bzi-card-badges">
                    {item.mutual && (
                      <span className="badge badge-success">Mutual Interest</span>
                    )}
                    {!item.mutual && (
                      <span className="badge badge-muted">Candidate Only</span>
                    )}
                  </div>
                </div>
                <div className="bzi-card-actions">
                  {item.mutual && (
                    <button
                      className="btn btn-primary btn-small"
                      onClick={() => startNegotiation(item.interest_id)}
                    >
                      Start Negotiation
                    </button>
                  )}
                </div>
              </div>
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
