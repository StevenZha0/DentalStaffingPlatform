// This file is generated with cursor.
// All avatars are impoted from https://www.dicebear.com/.

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import './UserProfileEdit.css';

export default function UserProfileEdit() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    phone_number: '',
    postal_address: '',
    birthday: '',
    biography: '',
  });
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [resumeUrl, setResumeUrl] = useState(null);
  const [uploadMsg, setUploadMsg] = useState('');
  const avatarRef = useRef(null);
  const resumeRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    api.get('/users/me')
      .then((p) => {
        if (cancelled) return;
        setForm({
          first_name: p.first_name || '',
          last_name: p.last_name || '',
          phone_number: p.phone_number || '',
          postal_address: p.postal_address || '',
          birthday: p.birthday || '',
          biography: p.biography || '',
        });
        setAvatarUrl(p.avatar);
        setResumeUrl(p.resume);
      })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      await api.patch('/users/me', form);
      navigate('/user/profile');
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadMsg('Uploading avatar…');
    try {
      const res = await api.upload('/users/me/avatar', file);
      setAvatarUrl(res.avatar);
      setUploadMsg('Avatar updated.');
    } catch (err) {
      setUploadMsg(err.message);
    }
  }

  async function handleResumeUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadMsg('Uploading resume…');
    try {
      const res = await api.upload('/users/me/resume', file);
      setResumeUrl(res.resume);
      setUploadMsg('Resume updated.');
    } catch (err) {
      setUploadMsg(err.message);
    }
  }

  if (loading) return <div className="upe-loading">Loading…</div>;
  if (error) return <div className="upe-error">{error}</div>;

  const displayAvatar = avatarUrl
    ? `${api.API_BASE}${avatarUrl}`
    : `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
        form.first_name + ' ' + form.last_name
      )}`;

  return (
    <div className="user-profile-edit">
      <button className="back-link" onClick={() => navigate('/user/profile')}>
        ← Back to profile
      </button>
      <h1 className="upe-title">Edit Profile</h1>

      {/* Avatar upload */}
      <section className="upe-upload-section">
        <img className="upe-avatar-preview" src={displayAvatar} alt="Avatar" />
        <div className="upe-upload-controls">
          <button
            type="button"
            className="btn btn-secondary btn-small"
            onClick={() => avatarRef.current?.click()}
          >
            Change Avatar
          </button>
          <input
            ref={avatarRef}
            type="file"
            accept="image/png,image/jpeg"
            hidden
            onChange={handleAvatarUpload}
          />
          <span className="upe-upload-hint">PNG or JPEG</span>
        </div>
      </section>

      {/* Resume upload */}
      <section className="upe-upload-section">
        <div className="upe-upload-controls">
          <span className="upe-upload-label">Resume</span>
          {resumeUrl ? (
            <a
              href={`${api.API_BASE}${resumeUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="up-file-link"
            >
              Current resume
            </a>
          ) : (
            <span className="upe-upload-hint">No resume uploaded</span>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-small"
            onClick={() => resumeRef.current?.click()}
          >
            {resumeUrl ? 'Replace Resume' : 'Upload Resume'}
          </button>
          <input
            ref={resumeRef}
            type="file"
            accept="application/pdf"
            hidden
            onChange={handleResumeUpload}
          />
          <span className="upe-upload-hint">PDF only</span>
        </div>
      </section>

      {uploadMsg && <p className="upe-upload-msg">{uploadMsg}</p>}

      {/* Profile form */}
      <form className="upe-form" onSubmit={handleSave}>
        {saveError && <p className="form-error">{saveError}</p>}

        <div className="field-row">
          <label className="field">
            <span className="field-label">First name</span>
            <input
              name="first_name"
              value={form.first_name}
              onChange={handleChange}
              required
            />
          </label>
          <label className="field">
            <span className="field-label">Last name</span>
            <input
              name="last_name"
              value={form.last_name}
              onChange={handleChange}
              required
            />
          </label>
        </div>

        <label className="field">
          <span className="field-label">Phone number</span>
          <input
            name="phone_number"
            value={form.phone_number}
            onChange={handleChange}
          />
        </label>

        <label className="field">
          <span className="field-label">Postal address</span>
          <input
            name="postal_address"
            value={form.postal_address}
            onChange={handleChange}
          />
        </label>

        <label className="field">
          <span className="field-label">Birthday</span>
          <input
            name="birthday"
            type="date"
            value={form.birthday}
            onChange={handleChange}
          />
        </label>

        <label className="field">
          <span className="field-label">Biography</span>
          <textarea
            name="biography"
            className="upe-textarea"
            value={form.biography}
            onChange={handleChange}
            rows={4}
          />
        </label>

        <div className="upe-form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/user/profile')}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
