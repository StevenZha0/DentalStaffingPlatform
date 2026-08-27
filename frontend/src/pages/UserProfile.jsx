// This file is generated with cursor.
// All avatars are impoted from https://www.dicebear.com/.

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import './UserProfile.css';

export default function UserProfile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [qualifications, setQualifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [availLoading, setAvailLoading] = useState(false);
  const [availError, setAvailError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [p, q] = await Promise.all([
          api.get('/users/me'),
          api.get('/users/me/qualifications'),
        ]);
        if (!cancelled) {
          setProfile(p);
          setQualifications(q.results || []);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  async function toggleAvailability() {
    if (!profile) return;
    setAvailLoading(true);
    setAvailError('');
    try {
      const res = await api.patch('/users/me/available', {
        available: !profile.available,
      });
      setProfile((prev) => ({ ...prev, available: res.available }));
    } catch (err) {
      setAvailError(err.message);
    } finally {
      setAvailLoading(false);
    }
  }

  if (loading) {
    return <div className="up-loading">Loading profile…</div>;
  }
  if (error) {
    return <div className="up-error">{error}</div>;
  }
  if (!profile) return null;

  const approvedQuals = qualifications.filter((q) => q.status === 'approved');
  const avatarUrl = profile.avatar
    ? `${api.API_BASE}${profile.avatar}`
    : `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
        profile.first_name + ' ' + profile.last_name
      )}`;

  return (
    <div className="user-profile">
      {/* Header card */}
      <div className="up-header-card">
        <img className="up-avatar" src={avatarUrl} alt="Avatar" />
        <div className="up-header-info">
          <h1 className="up-name">
            {profile.first_name} {profile.last_name}
          </h1>
          <p className="up-email">{profile.email}</p>
          <div className="up-badges">
            <span
              className={`badge ${profile.available ? 'badge-success' : 'badge-muted'}`}
            >
              {profile.available ? 'Available' : 'Unavailable'}
            </span>
            {profile.suspended && (
              <span className="badge badge-danger">Suspended</span>
            )}
          </div>
        </div>
        <div className="up-header-actions">
          <button
            className="btn btn-secondary"
            onClick={() => navigate('/user/edit')}
          >
            Edit Profile
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => navigate('/forgot-password')}
          >
            Reset Password
          </button>
        </div>
      </div>

      {/* Availability */}
      <section className="up-section">
        <h2 className="up-section-title">Availability</h2>
        {profile.suspended ? (
          <p className="up-muted">
            Your account is suspended. You cannot set yourself as available.
          </p>
        ) : approvedQuals.length === 0 && !profile.available ? (
          <p className="up-muted">
            You need at least one approved qualification before you can set
            yourself as available.{' '}
            <button
              className="inline-link"
              onClick={() => navigate('/user/qualifications')}
            >
              Manage Qualifications →
            </button>
          </p>
        ) : (
          <>
            <button
              className={`btn ${profile.available ? 'btn-secondary' : 'btn-primary'}`}
              onClick={toggleAvailability}
              disabled={availLoading}
            >
              {availLoading
                ? 'Updating…'
                : profile.available
                  ? 'Set Unavailable'
                  : 'Set Available'}
            </button>
            {availError && (
              <p className="up-inline-error">{availError}</p>
            )}
          </>
        )}
      </section>

      {/* Personal info */}
      <section className="up-section">
        <h2 className="up-section-title">Personal Information</h2>
        <dl className="up-info-grid">
          <div className="up-info-item">
            <dt>Phone</dt>
            <dd>{profile.phone_number || '—'}</dd>
          </div>
          <div className="up-info-item">
            <dt>Address</dt>
            <dd>{profile.postal_address || '—'}</dd>
          </div>
          <div className="up-info-item">
            <dt>Birthday</dt>
            <dd>{profile.birthday || '—'}</dd>
          </div>
          <div className="up-info-item">
            <dt>Member since</dt>
            <dd>{new Date(profile.createdAt).toLocaleDateString()}</dd>
          </div>
        </dl>
      </section>

      {/* Biography */}
      <section className="up-section">
        <h2 className="up-section-title">Biography</h2>
        <p className="up-biography">
          {profile.biography || 'No biography added yet.'}
        </p>
      </section>

      {/* Resume */}
      <section className="up-section">
        <h2 className="up-section-title">Resume</h2>
        {profile.resume ? (
          <a
            href={`${api.API_BASE}${profile.resume}`}
            target="_blank"
            rel="noopener noreferrer"
            className="up-file-link"
          >
            View Resume (PDF)
          </a>
        ) : (
          <p className="up-muted">No resume uploaded.</p>
        )}
      </section>

      {/* Approved qualifications */}
      <section className="up-section">
        <h2 className="up-section-title">Approved Qualifications</h2>
        {approvedQuals.length > 0 ? (
          <ul className="up-quals-list">
            {approvedQuals.map((q) => (
              <li key={q.id} className="up-qual-item">
                <span className="badge badge-success">Approved</span>
                <span>{q.position_type.name}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="up-muted">No approved qualifications yet.</p>
        )}
        <button
          className="btn btn-ghost"
          onClick={() => navigate('/user/qualifications')}
        >
          Manage Qualifications →
        </button>
      </section>
    </div>
  );
}
