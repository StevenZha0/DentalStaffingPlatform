// This file is generated with cursor.
// All avatars are impoted from https://www.dicebear.com/.

import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import './BizEdit.css';

export default function BizEdit() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [uploadMsg, setUploadMsg] = useState('');
  const [avatarUrl, setAvatarUrl] = useState(null);
  const avatarRef = useRef(null);

  const [form, setForm] = useState({
    business_name: '', owner_name: '', phone_number: '',
    postal_address: '', lat: '', lon: '', biography: '',
  });

  useEffect(() => {
    let cancelled = false;
    api.get('/businesses/me')
      .then((b) => {
        if (cancelled) return;
        setForm({
          business_name: b.business_name || '',
          owner_name: b.owner_name || '',
          phone_number: b.phone_number || '',
          postal_address: b.postal_address || '',
          lat: b.location?.lat ?? '',
          lon: b.location?.lon ?? '',
          biography: b.biography || '',
        });
        setAvatarUrl(b.avatar);
      })
      .catch((e) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      const body = {
        business_name: form.business_name,
        owner_name: form.owner_name,
        phone_number: form.phone_number,
        postal_address: form.postal_address,
        biography: form.biography,
      };
      if (form.lat !== '' && form.lon !== '') {
        body.location = { lat: Number(form.lat), lon: Number(form.lon) };
      }
      await api.patch('/businesses/me', body);
      navigate('/business/profile');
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
      const res = await api.upload('/businesses/me/avatar', file);
      setAvatarUrl(res.avatar);
      setUploadMsg('Avatar updated.');
    } catch (err) {
      setUploadMsg(err.message);
    }
  }

  if (loading) return <div className="bze-status">Loading…</div>;
  if (error) return <div className="bze-status bze-error">{error}</div>;

  const displayAvatar = avatarUrl
    ? `${api.API_BASE}${avatarUrl}`
    : `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(form.business_name)}`;

  return (
    <div className="biz-edit">
      <button className="back-link" onClick={() => navigate('/business/profile')}>
        ← Back to profile
      </button>
      <h1 className="bze-title">Edit Business Profile</h1>

      <section className="bze-upload-section">
        <img className="bze-avatar-preview" src={displayAvatar} alt="Avatar" width="64" height="64" />
        <div className="bze-upload-controls">
          <button type="button" className="btn btn-secondary btn-small" onClick={() => avatarRef.current?.click()}>
            Change Avatar
          </button>
          <input ref={avatarRef} type="file" accept="image/png,image/jpeg" hidden onChange={handleAvatarUpload} />
          <span className="bze-hint">PNG or JPEG</span>
        </div>
      </section>
      {uploadMsg && <p className="bze-upload-msg">{uploadMsg}</p>}

      <form className="bze-form" onSubmit={handleSave}>
        {saveError && <p className="form-error">{saveError}</p>}

        <div className="field-row">
          <label className="field">
            <span className="field-label">Business name</span>
            <input name="business_name" value={form.business_name} onChange={handleChange} required />
          </label>
          <label className="field">
            <span className="field-label">Owner name</span>
            <input name="owner_name" value={form.owner_name} onChange={handleChange} required />
          </label>
        </div>

        <label className="field">
          <span className="field-label">Phone number</span>
          <input name="phone_number" value={form.phone_number} onChange={handleChange} />
        </label>

        <label className="field">
          <span className="field-label">Postal address</span>
          <input name="postal_address" value={form.postal_address} onChange={handleChange} />
        </label>

        <div className="field-row">
          <label className="field">
            <span className="field-label">Latitude</span>
            <input name="lat" type="number" step="any" value={form.lat} onChange={handleChange} />
          </label>
          <label className="field">
            <span className="field-label">Longitude</span>
            <input name="lon" type="number" step="any" value={form.lon} onChange={handleChange} />
          </label>
        </div>

        <label className="field">
          <span className="field-label">Biography</span>
          <textarea name="biography" className="bze-textarea" value={form.biography} onChange={handleChange} rows={4} />
        </label>

        <div className="bze-form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/business/profile')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
