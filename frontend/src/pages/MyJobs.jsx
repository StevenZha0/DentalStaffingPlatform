// This file is generated with cursor.

import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import './MyJobs.css';

const STATUS_OPTIONS = ['filled', 'completed', 'canceled'];
const LIMIT = 5;

export default function MyJobs() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState(['filled', 'completed', 'canceled']);

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    setError('');
    try {
      const query = { page: p, limit: LIMIT };
      if (statusFilter.length > 0) query.status = statusFilter;
      const res = await api.get('/users/me/jobs', { query });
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
    const map = { filled: 'badge-info', completed: 'badge-success', canceled: 'badge-danger' };
    return map[s] || 'badge-muted';
  };

  const totalPages = Math.max(1, Math.ceil(count / LIMIT));

  return (
    <div className="my-jobs-page">
      <h1 className="mj-title">My Jobs</h1>

      <div className="mj-filters">
        <span className="mj-filter-label">Status:</span>
        {STATUS_OPTIONS.map((s) => (
          <label key={s} className="mj-chip">
            <input type="checkbox" checked={statusFilter.includes(s)} onChange={() => toggleStatus(s)} />
            <span>{s}</span>
          </label>
        ))}
      </div>

      {error && <p className="mj-error">{error}</p>}

      {loading ? (
        <p className="mj-status">Loading jobs…</p>
      ) : jobs.length === 0 ? (
        <p className="mj-status">No jobs found matching the current filters.</p>
      ) : (
        <>
          <div className="mj-list">
            {jobs.map((job) => (
              <article key={job.id} className="mj-card" onClick={() => navigate(`/user/jobs/${job.id}`)}>
                <div className="mj-card-top">
                  <span className="mj-card-position">{job.position_type?.name}</span>
                  <span className={`badge ${statusBadge(job.status)}`}>{job.status}</span>
                </div>
                <span className="mj-card-business">{job.business?.business_name}</span>
                <div className="mj-card-details">
                  <span>${job.salary_min}–${job.salary_max}/hr</span>
                  <span>{fmtTime(job.start_time)} — {fmtTime(job.end_time)}</span>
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
