// This file is generated with cursor.

import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../utils/api';
import './BizJobDetail.css';

const DEFAULT_JOB_START_WINDOW_HOURS = 168;
const DEFAULT_NEGOTIATION_WINDOW_SECS = 900;

function toLocalISO(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function BizJobDetail() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [actionMsg, setActionMsg] = useState('');
  const [actionErr, setActionErr] = useState('');

  useEffect(() => {
    let cancelled = false;
    api.get(`/jobs/${jobId}`)
      .then((d) => {
        if (!cancelled) {
          setJob(d);
          setEditForm({
            salary_min: d.salary_min, salary_max: d.salary_max,
            start_time: toLocal(d.start_time), end_time: toLocal(d.end_time),
            note: d.note || '',
          });
        }
      })
      .catch((e) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [jobId]);

  function toLocal(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  }

  function fmtTime(iso) {
    if (!iso) return '—';
    return new Date(iso).toLocaleString(undefined, {
      weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  }

  const minStartStr = useMemo(() => toLocalISO(new Date(Date.now() + DEFAULT_NEGOTIATION_WINDOW_SECS * 1000)), []);
  const maxStartStr = useMemo(() => toLocalISO(new Date(Date.now() + DEFAULT_JOB_START_WINDOW_HOURS * 3600_000)), []);
  const minEndStr = editForm.start_time || minStartStr;

  async function handleSaveEdit(e) {
    e.preventDefault();
    setSaving(true);
    setActionErr('');

    const salaryMin = Number(editForm.salary_min);
    const salaryMax = Number(editForm.salary_max);
    const startDate = new Date(editForm.start_time);
    const endDate = new Date(editForm.end_time);
    const now = new Date();
    const negotiationDeadline = new Date(startDate.getTime() - DEFAULT_NEGOTIATION_WINDOW_SECS * 1000);
    const maxStart = new Date(now.getTime() + DEFAULT_JOB_START_WINDOW_HOURS * 3600_000);

    if (salaryMin < 0) { setActionErr('Minimum salary cannot be negative.'); setSaving(false); return; }
    if (salaryMax < salaryMin) { setActionErr('Maximum salary must be at least the minimum salary.'); setSaving(false); return; }
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) { setActionErr('Please enter valid start and end times.'); setSaving(false); return; }
    if (startDate <= now) { setActionErr('Start time must be in the future.'); setSaving(false); return; }
    if (now >= negotiationDeadline) {
      setActionErr(`Start time is too soon. There must be at least ${Math.ceil(DEFAULT_NEGOTIATION_WINDOW_SECS / 60)} minutes before the job starts for the negotiation window.`);
      setSaving(false); return;
    }
    if (startDate > maxStart) {
      setActionErr(`Start time is too far in the future. Jobs must start within ${DEFAULT_JOB_START_WINDOW_HOURS / 24} days from now.`);
      setSaving(false); return;
    }
    if (endDate <= startDate) { setActionErr('End time must be after start time.'); setSaving(false); return; }

    try {
      const body = {
        salary_min: salaryMin,
        salary_max: salaryMax,
        start_time: startDate.toISOString(),
        end_time: endDate.toISOString(),
        note: editForm.note,
      };
      const res = await api.patch(`/businesses/me/jobs/${jobId}`, body);
      setJob((prev) => ({ ...prev, ...res }));
      setEditing(false);
      setActionMsg('Job updated.');
    } catch (err) {
      if (err.status === 400) {
        setActionErr('The server rejected the update — an administrator may have adjusted the job start window or negotiation window. Please verify your times are within the allowed range.');
      } else if (err.status === 409) {
        setActionErr('This job can no longer be edited (it may have been filled, expired, or started).');
      } else {
        setActionErr(err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this job posting? This cannot be undone.')) return;
    setActionErr('');
    try {
      await api.delete(`/businesses/me/jobs/${jobId}`);
      navigate('/business/jobs');
    } catch (err) {
      setActionErr(err.message);
    }
  }

  async function handleNoShow() {
    if (!window.confirm('Report worker as no-show? This will cancel the job and suspend the worker.')) return;
    setActionErr('');
    try {
      const res = await api.patch(`/jobs/${jobId}/no-show`);
      setJob((prev) => ({ ...prev, status: res.status, updatedAt: res.updatedAt }));
      setActionMsg('No-show reported. Job has been canceled.');
    } catch (err) {
      setActionErr(err.message);
    }
  }

  const statusBadge = (s) => {
    const map = { open: 'badge-success', filled: 'badge-info', expired: 'badge-muted', canceled: 'badge-danger', completed: 'badge-muted' };
    return map[s] || 'badge-muted';
  };

  if (loading) return <div className="bjd-status">Loading job…</div>;
  if (error) return <div className="bjd-status bjd-error">{error}</div>;
  if (!job) return null;

  const now = Date.now();
  const canEdit = job.status === 'open';
  const canDelete = job.status === 'open' || job.status === 'expired';
  const canNoShow = job.status === 'filled' &&
    now >= new Date(job.start_time).getTime() &&
    now < new Date(job.end_time).getTime();

  return (
    <div className="biz-job-detail">
      <button className="back-link" onClick={() => navigate('/business/jobs')}>← Back to jobs</button>

      <div className="bjd-header">
        <h1 className="bjd-title">{job.position_type?.name}</h1>
        <span className={`badge ${statusBadge(job.status)}`}>{job.status}</span>
      </div>

      {actionMsg && <p className="bjd-msg bjd-msg-ok">{actionMsg}</p>}
      {actionErr && <p className="bjd-msg bjd-msg-err">{actionErr}</p>}

      {/* Job info */}
      <div className="bjd-info-grid">
        <div className="bjd-info-item"><span className="bjd-label">Salary</span><span className="bjd-value">${job.salary_min}–${job.salary_max}/hr</span></div>
        <div className="bjd-info-item"><span className="bjd-label">Start</span><span className="bjd-value">{fmtTime(job.start_time)}</span></div>
        <div className="bjd-info-item"><span className="bjd-label">End</span><span className="bjd-value">{fmtTime(job.end_time)}</span></div>
        <div className="bjd-info-item"><span className="bjd-label">Updated</span><span className="bjd-value">{fmtTime(job.updatedAt)}</span></div>
      </div>

      {job.note && <div className="bjd-note"><span className="bjd-label">Note</span><p>{job.note}</p></div>}

      {job.worker && (
        <div className="bjd-worker-card">
          <span className="bjd-label">Assigned Worker</span>
          <p className="bjd-worker-name">{job.worker.first_name} {job.worker.last_name}</p>
        </div>
      )}

      {/* Navigation to candidates / interests */}
      <div className="bjd-nav-links">
        <button className="btn btn-secondary" onClick={() => navigate(`/business/jobs/${jobId}/candidates`)}>
          View Candidates
        </button>
        <button className="btn btn-secondary" onClick={() => navigate(`/business/jobs/${jobId}/interests`)}>
          View Interested Users
        </button>
      </div>

      {/* Actions */}
      <div className="bjd-actions">
        {canEdit && !editing && (
          <button className="btn btn-primary" onClick={() => setEditing(true)}>Edit Posting</button>
        )}
        {canDelete && (
          <button className="btn btn-danger-outline" onClick={handleDelete}>Delete Posting</button>
        )}
        {canNoShow && (
          <button className="btn btn-danger-outline" onClick={handleNoShow}>Report No-Show</button>
        )}
      </div>

      {/* Edit form */}
      {editing && (
        <form className="bjd-edit-form" onSubmit={handleSaveEdit}>
          <h2 className="bjd-edit-title">Edit Job Posting</h2>
          <div className="field-row">
            <label className="field">
              <span className="field-label">Min Salary</span>
              <input type="number" min="0" step="0.01" value={editForm.salary_min} onChange={(e) => setEditForm((p) => ({ ...p, salary_min: e.target.value }))} required />
            </label>
            <label className="field">
              <span className="field-label">Max Salary</span>
              <input type="number" min="0" step="0.01" value={editForm.salary_max} onChange={(e) => setEditForm((p) => ({ ...p, salary_max: e.target.value }))} required />
            </label>
          </div>
          <div className="field-row">
            <label className="field">
              <span className="field-label">Start Time</span>
              <input type="datetime-local" min={minStartStr} max={maxStartStr} value={editForm.start_time} onChange={(e) => setEditForm((p) => ({ ...p, start_time: e.target.value }))} required />
              <span className="field-hint">At least {DEFAULT_NEGOTIATION_WINDOW_SECS / 60} min from now, within {DEFAULT_JOB_START_WINDOW_HOURS / 24} days</span>
            </label>
            <label className="field">
              <span className="field-label">End Time</span>
              <input type="datetime-local" min={minEndStr} value={editForm.end_time} onChange={(e) => setEditForm((p) => ({ ...p, end_time: e.target.value }))} required />
              <span className="field-hint">Must be after start time</span>
            </label>
          </div>
          <label className="field">
            <span className="field-label">Note</span>
            <textarea className="bjd-textarea" rows={2} value={editForm.note} onChange={(e) => setEditForm((p) => ({ ...p, note: e.target.value }))} />
          </label>
          <div className="bjd-edit-actions">
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</button>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      )}
    </div>
  );
}
