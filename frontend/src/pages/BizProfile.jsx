// This file is generated with cursor.
// All avatars are impoted from https://www.dicebear.com/.

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import './BizProfile.css';

export default function BizProfile() {
  const navigate = useNavigate();
  const [biz, setBiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    api.get('/businesses/me')
      .then((d) => { if (!cancelled) setBiz(d); })
      .catch((e) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  if (loading) return <div className="bzp-status">Loading profile…</div>;
  if (error) return <div className="bzp-status bzp-error">{error}</div>;
  if (!biz) return null;

  const avatarUrl = biz.avatar
    ? `${api.API_BASE}${biz.avatar}`
    : `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(biz.business_name)}`;

  return (
    <div className="biz-profile">
      <div className="bzp-header-card">
        <img className="bzp-avatar" src={avatarUrl} alt="Avatar" width="80" height="80" />
        <div className="bzp-header-info">
          <h1 className="bzp-name">{biz.business_name}</h1>
          <p className="bzp-email">{biz.email}</p>
          <div className="bzp-badges">
            <span className={`badge ${biz.verified ? 'badge-success' : 'badge-warning'}`}>
              {biz.verified ? 'Verified' : 'Not Verified'}
            </span>
            {!biz.activated && <span className="badge badge-muted">Not Activated</span>}
          </div>
        </div>
        <div className="bzp-header-actions">
          <button className="btn btn-secondary" onClick={() => navigate('/business/edit')}>
            Edit Profile
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/forgot-password')}>
            Reset Password
          </button>
        </div>
      </div>

      <section className="bzp-section">
        <h2 className="bzp-section-title">Business Information</h2>
        <dl className="bzp-info-grid">
          <div className="bzp-info-item"><dt>Owner</dt><dd>{biz.owner_name || '—'}</dd></div>
          <div className="bzp-info-item"><dt>Phone</dt><dd>{biz.phone_number || '—'}</dd></div>
          <div className="bzp-info-item"><dt>Address</dt><dd>{biz.postal_address || '—'}</dd></div>
          {biz.location && (
            <div className="bzp-info-item">
              <dt>Location</dt>
              <dd>{biz.location.lat?.toFixed(4)}, {biz.location.lon?.toFixed(4)}</dd>
            </div>
          )}
          <div className="bzp-info-item">
            <dt>Member since</dt>
            <dd>{new Date(biz.createdAt).toLocaleDateString()}</dd>
          </div>
        </dl>
      </section>

      <section className="bzp-section">
        <h2 className="bzp-section-title">Biography</h2>
        <p className="bzp-bio">{biz.biography || 'No biography added yet.'}</p>
      </section>

      {!biz.verified && (
        <section className="bzp-section">
          <div className="bzp-notice">
            Your business is not yet verified by an administrator. You will be
            able to create job postings once verified.
          </div>
        </section>
      )}
    </div>
  );
}
