// This file is generated with cursor.

import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../utils/api';
import './BizCandidates.css';

const LIMIT = 5;

export default function BizCandidates() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/jobs/${jobId}/candidates`, {
        query: { page: p, limit: LIMIT },
      });
      setCandidates(res.results || []);
      setCount(typeof res.count === 'number' ? res.count : 0);
      setPage(p);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => { load(); }, [load]);

  async function handleInvite(userId, interested) {
    setActionMsg('');
    try {
      await api.patch(`/jobs/${jobId}/candidates/${userId}/interested`, { interested });
      setActionMsg(interested ? 'Candidate invited.' : 'Invitation withdrawn.');
      await load(page);
    } catch (err) {
      setActionMsg(err.message);
    }
  }

  const totalPages = Math.max(1, Math.ceil(count / LIMIT));

  return (
    <div className="biz-candidates-page">
      <button className="back-link" onClick={() => navigate(`/business/jobs/${jobId}`)}>
        ← Back to job
      </button>
      <h1 className="bzc-title">Candidates</h1>
      <p className="bzc-lead">Discoverable qualified users for this job posting.</p>

      {actionMsg && <p className="bzc-action-msg">{actionMsg}</p>}
      {error && <p className="bzc-error">{error}</p>}

      {loading ? (
        <p className="bzc-status">Loading candidates…</p>
      ) : candidates.length === 0 ? (
        <p className="bzc-status">No discoverable candidates right now.</p>
      ) : (
        <>
          <div className="bzc-list">
            {candidates.map((c) => (
              <div key={c.id} className="bzc-card">
                <div className="bzc-card-info" onClick={() => navigate(`/business/jobs/${jobId}/candidates/${c.id}`)}>
                  <div className="bzc-card-top">
                    <span className="bzc-card-name">{c.first_name} {c.last_name}</span>
                    {c.invited && <span className="badge badge-info">Invited</span>}
                  </div>
                  {c.qualification_summary && (
                    <p className="bzc-card-qual">{c.qualification_summary}</p>
                  )}
                </div>
                <div className="bzc-card-actions">
                  {c.invited ? (
                    <button className="btn btn-secondary btn-small" onClick={() => handleInvite(c.id, false)}>
                      Withdraw
                    </button>
                  ) : (
                    <button className="btn btn-primary btn-small" onClick={() => handleInvite(c.id, true)}>
                      Invite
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
