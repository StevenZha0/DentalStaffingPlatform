// This file is generated with cursor.
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../utils/api';
import './AdminCommon.css';

export default function AdminUserDetail() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let mounted = true;
    api.get(`/admin/users/${userId}`)
      .then((res) => { if (mounted) setUser(res); })
      .catch((err) => { if (mounted) setError(err.message); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [userId]);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  async function toggleSuspended() {
    setMessage('');
    setError('');
    try {
      const next = !user.suspended;
      await api.patch(`/users/${userId}/suspended`, { suspended: next });
      setUser((prev) => ({ ...prev, suspended: next }));
      setMessage(next ? 'User suspended.' : 'User unsuspended.');
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="admin-meta" style={{ padding: '32px 0', textAlign: 'center' }}>Loading user…</div>;
  if (error && !user) return <p className="admin-error">{error}</p>;
  if (!user) return <p className="admin-meta">User not found.</p>;

  return (
    <div className="admin-detail">
      <button className="back-link" onClick={() => navigate('/admin/users')}>← Back to users</button>

      <div className="admin-detail-header">
        <h1 className="admin-detail-title">{user.first_name} {user.last_name}</h1>
        <span className={`badge ${user.activated ? 'badge-success' : 'badge-muted'}`}>
          {user.activated ? 'Activated' : 'Not activated'}
        </span>
        {user.suspended && <span className="badge badge-danger">Suspended</span>}
      </div>

      {message && <p className="admin-success">{message}</p>}
      {error && <p className="admin-error">{error}</p>}

      <div className="admin-info-grid">
        <div className="admin-info-item">
          <span className="admin-info-label">ID</span>
          <span className="admin-info-value">{user.id}</span>
        </div>
        <div className="admin-info-item">
          <span className="admin-info-label">Email</span>
          <span className="admin-info-value">{user.email}</span>
        </div>
        <div className="admin-info-item">
          <span className="admin-info-label">Phone</span>
          <span className="admin-info-value">{user.phone_number || 'N/A'}</span>
        </div>
        <div className="admin-info-item">
          <span className="admin-info-label">Address</span>
          <span className="admin-info-value">{user.postal_address || 'N/A'}</span>
        </div>
      </div>

      <div className="admin-detail-actions">
        <button
          className={`btn ${user.suspended ? 'btn-primary' : 'btn-secondary'}`}
          onClick={toggleSuspended}
        >
          {user.suspended ? 'Unsuspend' : 'Suspend'}
        </button>
      </div>
    </div>
  );
}
