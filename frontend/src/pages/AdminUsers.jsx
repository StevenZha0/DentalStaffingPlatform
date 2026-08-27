// This file is generated with cursor.
import { useCallback, useEffect, useState } from 'react';
import { api } from '../utils/api';
import AdminUserCard from '../components/AdminUserCard';
import './AdminCommon.css';

const LIMIT = 5;

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [keyword, setKeyword] = useState('');
  const [activated, setActivated] = useState('');
  const [suspended, setSuspended] = useState('');

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/users', {
        query: { page: p, limit: LIMIT, keyword, activated, suspended },
      });
      setUsers(res.results || []);
      setCount(typeof res.count === 'number' ? res.count : 0);
      setPage(p);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [keyword, activated, suspended]);

  useEffect(() => { load(1); }, [load]);

  const totalPages = Math.max(1, Math.ceil(count / LIMIT));

  return (
    <div>
      <h1 className="admin-page-title">Regular Users</h1>
      <p className="admin-page-lead">Filter, paginate, and manage suspension status.</p>

      <div className="admin-filters">
        <label className="admin-filter">
          <span className="admin-filter-label">Keyword</span>
          <input className="admin-input" value={keyword} placeholder="Search users" onChange={(e) => setKeyword(e.target.value)} />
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
          <span className="admin-filter-label">Suspension</span>
          <select className="admin-select" value={suspended} onChange={(e) => setSuspended(e.target.value)}>
            <option value="">Any</option>
            <option value="true">Suspended</option>
            <option value="false">Not suspended</option>
          </select>
        </label>
        <button className="btn btn-secondary btn-small" onClick={() => load(1)}>Apply</button>
      </div>

      {error && <p className="admin-error">{error}</p>}

      {loading ? (
        <p className="admin-meta">Loading users…</p>
      ) : (
        <div className="admin-grid">
          {users.map((u) => (
            <AdminUserCard key={u.id} user={u} />
          ))}
          {!users.length && <p className="admin-meta">No users found.</p>}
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
