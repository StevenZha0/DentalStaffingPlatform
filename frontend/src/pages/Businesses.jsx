// This file is generated with cursor.

import { useCallback, useEffect, useState } from 'react';
import BusinessCard from '../components/BusinessCard';
import { api } from '../utils/api';

const SORT_OPTIONS = [
  { value: '', label: 'Default' },
  { value: 'business_name', label: 'Business Name' },
  { value: 'email', label: 'Email' },
];

const LIMIT = 5;

export default function Businesses() {
  const [businesses, setBusinesses] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [keyword, setKeyword] = useState('');
  const [appliedKeyword, setAppliedKeyword] = useState('');
  const [sort, setSort] = useState('');
  const [order, setOrder] = useState('asc');

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    setError('');
    try {
      const query = { page: p, limit: LIMIT };
      if (appliedKeyword.trim()) query.keyword = appliedKeyword.trim();
      if (sort) query.sort = sort;
      query.order = order;
      const res = await api.get('/businesses/public', { query });
      setBusinesses(res.results || []);
      setCount(typeof res.count === 'number' ? res.count : 0);
      setPage(p);
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message || 'Could not load businesses.');
    } finally {
      setLoading(false);
    }
  }, [appliedKeyword, sort, order]);

  useEffect(() => { load(1); }, [load]);

  function handleSearch(e) {
    e.preventDefault();
    setAppliedKeyword(keyword);
  }

  function handleClearSearch() {
    setKeyword('');
    setAppliedKeyword('');
  }

  const totalPages = Math.max(1, Math.ceil(count / LIMIT));

  return (
    <main className="landing-main" style={{ paddingTop: 32 }}>
      <h1 style={{ fontSize: '1.6rem', marginBottom: 8 }}>Businesses</h1>
      <p className="paths-intro">
        Browse businesses currently registered on TempStaffing.
      </p>

      <div className="jb-filters">
        <form className="jb-filter" onSubmit={handleSearch} style={{ flex: '1 1 180px' }}>
          <span className="jb-filter-label">Search</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <input
              className="jb-input"
              style={{ width: '100%', minWidth: 0 }}
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Name, email, phone…"
            />
            <button type="submit" className="btn btn-secondary btn-small">
              Search
            </button>
            {appliedKeyword && (
              <button type="button" className="btn btn-ghost btn-small" onClick={handleClearSearch}>
                Clear
              </button>
            )}
          </div>
        </form>

        <label className="jb-filter">
          <span className="jb-filter-label">Sort by</span>
          <select
            className="jb-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            {SORT_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </label>

        <label className="jb-filter">
          <span className="jb-filter-label">Order</span>
          <select
            className="jb-select"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </label>
      </div>

      {error && <p className="jb-error">{error}</p>}

      {loading ? (
        <p className="jb-loading">Loading businesses…</p>
      ) : businesses.length === 0 ? (
        <p className="jb-empty">No businesses found.</p>
      ) : (
        <>
          <div className="business-list">
            {businesses.map((b) => (
              <BusinessCard key={b.id} business={b} />
            ))}
          </div>

          <div className="pagination">
            <button
              className="btn btn-secondary btn-small"
              disabled={page <= 1 || loading}
              onClick={() => load(page - 1)}
            >
              Prev
            </button>
            <span className="pagination-status">
              Page {page} of {totalPages} ({count} total)
            </span>
            <button
              className="btn btn-secondary btn-small"
              disabled={page >= totalPages || loading}
              onClick={() => load(page + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </main>
  );
}
