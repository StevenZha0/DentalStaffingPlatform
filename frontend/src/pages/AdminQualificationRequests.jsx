// This file is generated with cursor.
import { useCallback, useEffect, useState } from 'react';
import { api } from '../utils/api';
import AdminQualificationCard from '../components/AdminQualificationCard';
import './AdminCommon.css';

const LIMIT = 5;

export default function AdminQualificationRequests() {
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [keyword, setKeyword] = useState('');

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/qualifications', {
        query: { page: p, limit: LIMIT, keyword, status: ['submitted', 'revised'] },
      });
      setItems(res.results || []);
      setCount(typeof res.count === 'number' ? res.count : 0);
      setPage(p);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [keyword]);

  useEffect(() => { load(1); }, [load]);

  const totalPages = Math.max(1, Math.ceil(count / LIMIT));

  return (
    <div>
      <h1 className="admin-page-title">Qualification Requests</h1>
      <p className="admin-page-lead">Requests currently requiring admin attention.</p>

      <div className="admin-filters">
        <label className="admin-filter">
          <span className="admin-filter-label">Keyword</span>
          <input className="admin-input" value={keyword} placeholder="Search by user info" onChange={(e) => setKeyword(e.target.value)} />
        </label>
        <button className="btn btn-secondary btn-small" onClick={() => load(1)}>Apply</button>
      </div>

      {error && <p className="admin-error">{error}</p>}
      {loading ? (
        <p>Loading requests...</p>
      ) : (
        <div className="admin-grid">
          {items.map((q) => (
            <AdminQualificationCard
              key={q.id}
              qualification={q}
              showReviewButton
              reviewPath={`/admin/qualifications/${q.id}`}
            />
          ))}
          {!items.length && <p>No pending requests.</p>}
        </div>
      )}

      <div className="pagination">
        <button className="btn btn-secondary btn-small" disabled={page <= 1} onClick={() => load(page - 1)}>Prev</button>
        <span className="pagination-status">Page {page} of {totalPages} ({count} total)</span>
        <button className="btn btn-secondary btn-small" disabled={page >= totalPages} onClick={() => load(page + 1)}>Next</button>
      </div>
    </div>
  );
}
