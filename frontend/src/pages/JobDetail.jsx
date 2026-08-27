// This file is generated with cursor.

import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../utils/api';
import './JobDetail.css';

export default function JobDetail() {
  const { jobId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [interestLoading, setInterestLoading] = useState(false);
  const [interestResult, setInterestResult] = useState(null);
  const [actionMsg, setActionMsg] = useState('');

  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const query = {};
    if (lat) query.lat = lat;
    if (lon) query.lon = lon;

    Promise.all([
      api.get(`/jobs/${jobId}`, { query }),
      api.get('/users/me/interests', { query: { limit: 200 } }).catch(() => ({ results: [] })),
    ])
      .then(([jobData, interestsData]) => {
        if (cancelled) return;
        setJob(jobData);
        const myInterest = (interestsData.results || []).find(
          (i) => i.job?.id === Number(jobId)
        );
        if (myInterest) setInterestResult({ candidate: { interested: true } });
      })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [jobId, lat, lon]);

  async function handleInterest(interested) {
    setInterestLoading(true);
    setActionMsg('');
    try {
      const res = await api.patch(`/jobs/${jobId}/interested`, { interested });
      setInterestResult(res);
      setActionMsg(interested ? 'Interest expressed!' : 'Interest withdrawn.');
    } catch (err) {
      setActionMsg(err.message);
    } finally {
      setInterestLoading(false);
    }
  }

  function fmtTime(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString(undefined, {
      weekday: 'short', month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  if (loading) return <div className="jd-loading">Loading job…</div>;
  if (error) return <div className="jd-error">{error}</div>;
  if (!job) return null;

  const hasInterest = interestResult
    ? interestResult.candidate?.interested === true
    : null;

  return (
    <div className="job-detail">
      <button className="back-link" onClick={() => navigate('/user/jobs')}>
        ← Back to jobs
      </button>

      <div className="jd-header">
        <h1 className="jd-title">{job.position_type?.name}</h1>
        <span className={`badge ${job.status === 'open' ? 'badge-success' : 'badge-muted'}`}>
          {job.status}
        </span>
      </div>

      <p className="jd-business">{job.business?.business_name}</p>

      {job.note && (
        <div className="jd-note">
          <span className="jd-label">Note</span>
          <p>{job.note}</p>
        </div>
      )}

      <div className="jd-info-grid">
        <div className="jd-info-item">
          <span className="jd-label">Salary Range</span>
          <span className="jd-value">${job.salary_min} – ${job.salary_max}/hr</span>
        </div>
        <div className="jd-info-item">
          <span className="jd-label">Start</span>
          <span className="jd-value">{fmtTime(job.start_time)}</span>
        </div>
        <div className="jd-info-item">
          <span className="jd-label">End</span>
          <span className="jd-value">{fmtTime(job.end_time)}</span>
        </div>
        {job.distance != null && (
          <div className="jd-info-item">
            <span className="jd-label">Distance</span>
            <span className="jd-value">{job.distance.toFixed(1)} km</span>
          </div>
        )}
        {job.eta != null && (
          <div className="jd-info-item">
            <span className="jd-label">ETA</span>
            <span className="jd-value">~{Math.round(job.eta)} min</span>
          </div>
        )}
        <div className="jd-info-item">
          <span className="jd-label">Last Updated</span>
          <span className="jd-value">{fmtTime(job.updatedAt)}</span>
        </div>
      </div>

      {/* Interest actions */}
      {job.status === 'open' && (
        <div className="jd-actions">
          {actionMsg && <p className="jd-action-msg">{actionMsg}</p>}
          <div className="jd-action-btns">
            <button
              className="btn btn-primary"
              onClick={() => handleInterest(true)}
              disabled={interestLoading || hasInterest === true}
            >
              {hasInterest === true ? 'Interest Expressed' : "I'm Interested"}
            </button>
            {hasInterest === true && (
              <button
                className="btn btn-secondary"
                onClick={() => handleInterest(false)}
                disabled={interestLoading}
              >
                Withdraw Interest
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
