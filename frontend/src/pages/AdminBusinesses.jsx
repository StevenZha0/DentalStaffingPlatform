// This file is generated with cursor.

import { useCallback, useEffect, useState } from 'react';
import { api } from '../utils/api';
import AdminBusinessCard from '../components/AdminBusinessCard';
import './AdminCommon.css';

const LIMIT = 5;

export default function AdminBusinesses() {
  const [results, setResults] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [keyword, setKeyword] = useState('');
  const [activated, setActivated] = useState('');
  const [verified, setVerified] = useState('');

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/businesses', {
        query: { page: p, limit: LIMIT, keyword, activated, verified },
      });
      setResults(res.results || []);
      setCount(typeof res.count === 'number' ? res.count : 0);
      setPage(p);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [keyword, activated, verified]);

  useEffect(() => { load(1); }, [load]);

  const totalPages = Math.max(1, Math.ceil(count / LIMIT));

  return (
    <div>
      <h1 className="admin-page-title">Businesses</h1>
      <p className="admin-page-lead">Filter businesses and control verification status.</p>

      <div className="admin-filters">
        <label className="admin-filter">
          <span className="admin-filter-label">Keyword</span>
          <input className="admin-input" value={keyword} placeholder="Search businesses" onChange={(e) => setKeyword(e.target.value)} />
        </label>
        <label className="admin-filter">
          <span className="admin-filter-label">Activation</span>
          <select className="admin-select" value={activated} onChange={(e) => setActivated(e.target.value)}>
            <option value="">Any</option>
            <option value="true">Activated</option>
            <option value="false">Not activated</option>
          </select>
        </label>
        <label className="admin-filter">
          <span className="admin-filter-label">Verification</span>
          <select className="admin-select" value={verified} onChange={(e) => setVerified(e.target.value)}>
            <option value="">Any</option>
            <option value="true">Verified</option>
            <option value="false">Unverified</option>
          </select>
        </label>
        <button className="btn btn-secondary btn-small" onClick={() => load(1)}>Apply</button>
      </div>

      {error && <p className="admin-error">{error}</p>}

      {loading ? (
        <p className="admin-meta">Loading businesses…</p>
      ) : (
        <div className="admin-grid">
          {results.map((b) => (
            <AdminBusinessCard key={b.id} business={b} />
          ))}
          {!results.length && <p className="admin-meta">No businesses found.</p>}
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
