// This file is generated with cursor.
// All avatars are impoted from https://www.dicebear.com/.

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../utils/api';
import './BizCandidateDetail.css';

export default function BizCandidateDetail() {
  const { jobId, userId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [invited, setInvited] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get(`/jobs/${jobId}/candidates/${userId}`),
      api.get(`/jobs/${jobId}/candidates`, { query: { limit: 200 } }).catch(() => ({ results: [] })),
    ])
      .then(([detail, candidates]) => {
        if (cancelled) return;
        setData(detail);
        const match = (candidates.results || []).find((c) => c.id === Number(userId));
        if (match) setInvited(!!match.invited);
      })
      .catch((e) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [jobId, userId]);

  async function handleInvite(interested) {
    setActionMsg('');
    try {
      await api.patch(`/jobs/${jobId}/candidates/${userId}/interested`, { interested });
      setInvited(interested);
      setActionMsg(interested ? 'Candidate invited.' : 'Invitation withdrawn.');
    } catch (err) {
      setActionMsg(err.message);
    }
  }

  if (loading) return <div className="bcd-status">Loading…</div>;
  if (error) return <div className="bcd-status bcd-error">{error}</div>;
  if (!data) return null;

  const { user, job } = data;
  const qual = user.qualification;

  const avatarUrl = user.avatar
    ? `${api.API_BASE}${user.avatar}`
    : `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.first_name + ' ' + user.last_name)}`;

  return (
    <div className="biz-candidate-detail">
      <button className="back-link" onClick={() => navigate(`/business/jobs/${jobId}/candidates`)}>
        ← Back to candidates
      </button>

      {actionMsg && <p className="bcd-action-msg">{actionMsg}</p>}

      <div className="bcd-header">
        <img className="bcd-avatar" src={avatarUrl} alt="Avatar" width="72" height="72" />
        <div className="bcd-header-info">
          <h1 className="bcd-name">{user.first_name} {user.last_name}</h1>
          {user.email && <p className="bcd-email">{user.email}</p>}
          {user.phone_number && <p className="bcd-phone">{user.phone_number}</p>}
        </div>
        {invited ? (
          <button className="btn btn-secondary" onClick={() => handleInvite(false)}>
            Withdraw Invitation
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => handleInvite(true)}>
            Express Interest
          </button>
        )}
      </div>

      {user.biography && (
        <section className="bcd-section">
          <h2 className="bcd-section-title">Biography</h2>
          <p className="bcd-bio">{user.biography}</p>
        </section>
      )}

      {user.resume && (
        <section className="bcd-section">
          <h2 className="bcd-section-title">Resume</h2>
          <a href={`${api.API_BASE}${user.resume}`} target="_blank" rel="noopener noreferrer" className="bcd-file-link">
            View Resume (PDF)
          </a>
        </section>
      )}

      {qual && (
        <section className="bcd-section">
          <h2 className="bcd-section-title">Qualification — {job.position_type?.name}</h2>
          {qual.note && <p className="bcd-qual-note">{qual.note}</p>}
          {qual.document && (
            <a href={`${api.API_BASE}${qual.document}`} target="_blank" rel="noopener noreferrer" className="bcd-file-link">
              View Qualification Document (PDF)
            </a>
          )}
          <p className="bcd-qual-updated">
            Last updated: {new Date(qual.updatedAt).toLocaleDateString()}
          </p>
        </section>
      )}

      <section className="bcd-section">
        <h2 className="bcd-section-title">Job Details</h2>
        <dl className="bcd-info-grid">
          <div className="bcd-info-item"><dt>Position</dt><dd>{job.position_type?.name}</dd></div>
          <div className="bcd-info-item"><dt>Status</dt><dd><span className={`badge ${job.status === 'open' ? 'badge-success' : 'badge-muted'}`}>{job.status}</span></dd></div>
          <div className="bcd-info-item"><dt>Start</dt><dd>{new Date(job.start_time).toLocaleString()}</dd></div>
          <div className="bcd-info-item"><dt>End</dt><dd>{new Date(job.end_time).toLocaleString()}</dd></div>
        </dl>
      </section>
    </div>
  );
}
