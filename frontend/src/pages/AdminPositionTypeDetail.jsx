// This file is generated with cursor.
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../utils/api';
import './AdminCommon.css';

export default function AdminPositionTypeDetail() {
  const { positionTypeId } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');

  useEffect(() => {
    let mounted = true;
    api.get(`/position-types/${positionTypeId}`)
      .then((res) => {
        if (mounted) {
          setItem(res);
          setEditName(res.name);
          setEditDesc(res.description);
        }
      })
      .catch((err) => { if (mounted) setError(err.message); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [positionTypeId]);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  async function handleSave() {
    setMessage('');
    setError('');
    try {
      const updated = await api.patch(`/position-types/${positionTypeId}`, {
        name: editName,
        description: editDesc,
      });
      setItem((prev) => ({ ...prev, ...updated }));
      setEditing(false);
      setMessage('Position type updated.');
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleHidden() {
    setMessage('');
    setError('');
    try {
      const next = !item.hidden;
      const updated = await api.patch(`/position-types/${positionTypeId}`, { hidden: next });
      setItem((prev) => ({ ...prev, ...updated }));
      setMessage(next ? 'Position type hidden.' : 'Position type now visible.');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this position type? This cannot be undone.')) return;
    setMessage('');
    setError('');
    try {
      await api.delete(`/position-types/${positionTypeId}`);
      navigate('/admin/position-types');
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="admin-meta" style={{ padding: '32px 0', textAlign: 'center' }}>Loading position type…</div>;
  if (error && !item) return <p className="admin-error">{error}</p>;
  if (!item) return <p className="admin-meta">Position type not found.</p>;

  return (
    <div className="admin-detail">
      <button className="back-link" onClick={() => navigate('/admin/position-types')}>← Back to position types</button>

      <div className="admin-detail-header">
        <h1 className="admin-detail-title">{item.name}</h1>
        <span className={`badge ${item.hidden ? 'badge-warning' : 'badge-success'}`}>
          {item.hidden ? 'Hidden' : 'Visible'}
        </span>
        <span className="badge badge-muted">Qualified: {item.num_qualified}</span>
      </div>

      {message && <p className="admin-success">{message}</p>}
      {error && <p className="admin-error">{error}</p>}

      <div className="admin-info-grid">
        <div className="admin-info-item">
          <span className="admin-info-label">ID</span>
          <span className="admin-info-value">{item.id}</span>
        </div>
        <div className="admin-info-item">
          <span className="admin-info-label">Qualified Users</span>
          <span className="admin-info-value">{item.num_qualified}</span>
        </div>
      </div>

      {!editing ? (
        <>
          <div className="admin-detail-section">
            <span className="admin-info-label">Description</span>
            <p>{item.description || 'No description.'}</p>
          </div>
          <div className="admin-detail-actions">
            <button className="btn btn-primary" onClick={() => setEditing(true)}>Edit</button>
            <button className="btn btn-secondary" onClick={toggleHidden}>
              {item.hidden ? 'Make Visible' : 'Hide'}
            </button>
            <button
              className="btn btn-secondary"
              disabled={item.num_qualified !== 0}
              onClick={handleDelete}
              title={item.num_qualified !== 0 ? 'Cannot delete — users are qualified for this position' : ''}
            >
              Delete
            </button>
          </div>
        </>
      ) : (
        <div className="admin-detail-section">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <label className="admin-filter">
              <span className="admin-filter-label">Name</span>
              <input className="admin-input" value={editName} onChange={(e) => setEditName(e.target.value)} />
            </label>
            <label className="admin-filter">
              <span className="admin-filter-label">Description</span>
              <textarea className="admin-textarea" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} />
            </label>
            <div className="admin-detail-actions" style={{ marginTop: 0 }}>
              <button className="btn btn-primary" onClick={handleSave}>Save</button>
              <button className="btn btn-secondary" onClick={() => { setEditing(false); setEditName(item.name); setEditDesc(item.description); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
