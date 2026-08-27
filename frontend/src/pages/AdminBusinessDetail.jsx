// This file is generated with cursor.

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../utils/api';
import './AdminCommon.css';

export default function AdminBusinessDetail() {
  const { businessId } = useParams();
  const navigate = useNavigate();
  const [biz, setBiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let mounted = true;
    api.get(`/businesses/${businessId}`)
      .then((res) => { if (mounted) setBiz(res); })
      .catch((err) => { if (mounted) setError(err.message); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [businessId]);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  async function toggleVerified() {
    setMessage('');
    setError('');
    try {
      const next = !biz.verified;
      await api.patch(`/businesses/${businessId}/verified`, { verified: next });
      setBiz((prev) => ({ ...prev, verified: next }));
      setMessage(next ? 'Business verified.' : 'Business unverified.');
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="admin-meta" style={{ padding: '32px 0', textAlign: 'center' }}>Loading business…</div>;
  if (error && !biz) return <p className="admin-error">{error}</p>;
  if (!biz) return <p className="admin-meta">Business not found.</p>;

  return (
    <div className="admin-detail">
      <button className="back-link" onClick={() => navigate('/admin/businesses')}>← Back to businesses</button>

      <div className="admin-detail-header">
        <img
          className="admin-detail-avatar"
          src={biz.avatar ? `${api.API_BASE}${biz.avatar}` : `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(biz.business_name)}`}
          alt="Avatar"
          width="64"
          height="64"
        />
        <h1 className="admin-detail-title">{biz.business_name}</h1>
        <span className={`badge ${biz.activated ? 'badge-success' : 'badge-muted'}`}>
          {biz.activated ? 'Activated' : 'Not activated'}
        </span>
        <span className={`badge ${biz.verified ? 'badge-info' : 'badge-warning'}`}>
          {biz.verified ? 'Verified' : 'Unverified'}
        </span>
      </div>

      {message && <p className="admin-success">{message}</p>}
      {error && <p className="admin-error">{error}</p>}

      <div className="admin-info-grid">
        <div className="admin-info-item">
          <span className="admin-info-label">ID</span>
          <span className="admin-info-value">{biz.id}</span>
        </div>
        <div className="admin-info-item">
          <span className="admin-info-label">Owner</span>
          <span className="admin-info-value">{biz.owner_name || 'N/A'}</span>
        </div>
        <div className="admin-info-item">
          <span className="admin-info-label">Email</span>
          <span className="admin-info-value">{biz.email}</span>
        </div>
        <div className="admin-info-item">
          <span className="admin-info-label">Phone</span>
          <span className="admin-info-value">{biz.phone_number || 'N/A'}</span>
        </div>
        <div className="admin-info-item">
          <span className="admin-info-label">Address</span>
          <span className="admin-info-value">{biz.postal_address || 'N/A'}</span>
        </div>
        <div className="admin-info-item">
          <span className="admin-info-label">Location</span>
          <span className="admin-info-value">
            {biz.location ? `${biz.location.lat}, ${biz.location.lon}` : 'N/A'}
          </span>
        </div>
        <div className="admin-info-item">
          <span className="admin-info-label">Created At</span>
          <span className="admin-info-value">{new Date(biz.createdAt).toLocaleDateString()}</span>
        </div>
      </div>

      {biz.biography && (
        <div className="admin-detail-section">
          <span className="admin-info-label">Biography</span>
          <p>{biz.biography}</p>
        </div>
      )}

      <div className="admin-detail-actions">
        <button
          className={`btn ${biz.verified ? 'btn-secondary' : 'btn-primary'}`}
          onClick={toggleVerified}
        >
          {biz.verified ? 'Unverify' : 'Verify'}
        </button>
      </div>
    </div>
  );
}
