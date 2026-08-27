// This file is generated with cursor.
import { useCallback, useEffect, useState } from 'react';
import { api } from '../utils/api';
import AdminPositionTypeCard from '../components/AdminPositionTypeCard';
import './AdminCommon.css';

const LIMIT = 5;

export default function AdminPositionTypes() {
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [keyword, setKeyword] = useState('');
  const [hidden, setHidden] = useState('');
  const [nameOrder, setNameOrder] = useState('asc');
  const [numQualifiedOrder, setNumQualifiedOrder] = useState('asc');

  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newHidden, setNewHidden] = useState(true);

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/position-types', {
        query: {
          page: p, limit: LIMIT, keyword, hidden,
          name: nameOrder, num_qualified: numQualifiedOrder,
        },
      });
      setItems(res.results || []);
      setCount(typeof res.count === 'number' ? res.count : 0);
      setPage(p);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [keyword, hidden, nameOrder, numQualifiedOrder]);

  useEffect(() => { load(1); }, [load]);
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  async function createPositionType() {
    setMessage('');
    setError('');
    try {
      await api.post('/position-types', {
        name: newName, description: newDescription, hidden: newHidden,
      });
      setNewName('');
      setNewDescription('');
      setNewHidden(true);
      setMessage('Position type created.');
      await load(1);
    } catch (err) {
      setError(err.message);
    }
  }

  const totalPages = Math.max(1, Math.ceil(count / LIMIT));

  return (
    <div>
      <h1 className="admin-page-title">Position Types</h1>
      <p className="admin-page-lead">Create and manage position types. Click to see details.</p>

      <div className="admin-card" style={{ marginBottom: '16px' }}>
        <h3 className="admin-card-title">Create Position Type</h3>
        <div className="admin-form-inline" style={{ marginTop: '8px' }}>
          <input className="admin-input" placeholder="Name" value={newName} onChange={(e) => setNewName(e.target.value)} />
          <input className="admin-input" placeholder="Description" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} />
          <label className="admin-meta" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <input type="checkbox" checked={newHidden} onChange={(e) => setNewHidden(e.target.checked)} /> Hidden
          </label>
          <button className="btn btn-primary btn-small" onClick={createPositionType} disabled={!newName || !newDescription}>
            Create
          </button>
        </div>
      </div>

      <div className="admin-filters">
        <label className="admin-filter">
          <span className="admin-filter-label">Keyword</span>
          <input className="admin-input" placeholder="Search position types" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
        </label>
        <label className="admin-filter">
          <span className="admin-filter-label">Visibility</span>
          <select className="admin-select" value={hidden} onChange={(e) => setHidden(e.target.value)}>
            <option value="">Any visibility</option>
            <option value="false">Visible</option>
            <option value="true">Hidden</option>
          </select>
        </label>
        <label className="admin-filter">
          <span className="admin-filter-label">Qualified Count</span>
          <select className="admin-select" value={numQualifiedOrder} onChange={(e) => setNumQualifiedOrder(e.target.value)}>
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </label>
        <label className="admin-filter">
          <span className="admin-filter-label">Name</span>
          <select className="admin-select" value={nameOrder} onChange={(e) => setNameOrder(e.target.value)}>
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </label>
        <button className="btn btn-secondary btn-small" onClick={() => load(1)}>Apply</button>
      </div>

      {message && <p className="admin-success">{message}</p>}
      {error && <p className="admin-error">{error}</p>}

      {loading ? (
        <p className="admin-meta">Loading position types…</p>
      ) : (
        <div className="admin-grid">
          {items.map((pt) => (
            <AdminPositionTypeCard key={pt.id} item={pt} />
          ))}
          {!items.length && <p className="admin-meta">No position types found.</p>}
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
