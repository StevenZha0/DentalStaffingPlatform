// This file is generated with cursor.

import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import './BizJobs.css';

const STATUS_OPTIONS = ['open', 'filled', 'expired', 'canceled', 'completed'];
const LIMIT = 5;

export default function BizJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);
  const [statusFilter, setStatusFilter] = useState(['open', 'filled']);

  useEffect(() => {
    api.get('/businesses/me')
      .then((b) => setVerified(b.verified))
      .catch(() => {});
  }, []);

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    setError('');
    try {
      const query = { page: p, limit: LIMIT };
      if (statusFilter.length > 0) query.status = statusFilter;
      const res = await api.get('/businesses/me/jobs', { query });
      setJobs(res.results || []);
      setCount(typeof res.count === 'number' ? res.count : 0);
      setPage(p);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { load(1); }, [load]);

  function toggleStatus(s) {
    setStatusFilter((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  }

  function fmtTime(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  }

  const statusBadge = (s) => {
    const map = { open: 'badge-success', filled: 'badge-info', expired: 'badge-muted', canceled: 'badge-danger', completed: 'badge-muted' };
    return map[s] || 'badge-muted';
  };

  const totalPages = Math.max(1, Math.ceil(count / LIMIT));

  return (
    <div className="biz-jobs-page">
      <div className="bzj-top">
        <h1 className="bzj-title">My Jobs</h1>
        {verified && (
          <button className="btn btn-primary" onClick={() => navigate('/business/jobs/create')}>
            Create Job
          </button>
        )}
      </div>
      {!verified && (
        <p className="bzj-notice">
          Your business must be verified before you can create job postings.
        </p>
      )}

      <div className="bzj-filters">
        <span className="bzj-filter-label">Status:</span>
        {STATUS_OPTIONS.map((s) => (
          <label key={s} className="bzj-chip">
            <input type="checkbox" checked={statusFilter.includes(s)} onChange={() => toggleStatus(s)} />
            <span>{s}</span>
          </label>
        ))}
      </div>

      {error && <p className="bzj-error">{error}</p>}

      {loading ? (
        <p className="bzj-status">Loading jobs…</p>
      ) : jobs.length === 0 ? (
        <p className="bzj-status">No jobs found matching the current filters.</p>
      ) : (
        <>
          <div className="bzj-list">
            {jobs.map((job) => (
              <article key={job.id} className="bzj-card" onClick={() => navigate(`/business/jobs/${job.id}`)}>
                <div className="bzj-card-top">
                  <span className="bzj-card-position">{job.position_type?.name}</span>
                  <span className={`badge ${statusBadge(job.status)}`}>{job.status}</span>
                </div>
                <div className="bzj-card-details">
                  <span>${job.salary_min}–${job.salary_max}/hr</span>
                  <span>{fmtTime(job.start_time)} — {fmtTime(job.end_time)}</span>
                </div>
                {job.worker && (
                  <p className="bzj-card-worker">
                    Worker: {job.worker.first_name} {job.worker.last_name}
                  </p>
                )}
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
