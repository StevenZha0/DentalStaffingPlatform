// This file is generated with cursor.

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import './BizJobCreate.css';

const DEFAULT_JOB_START_WINDOW_HOURS = 168;
const DEFAULT_NEGOTIATION_WINDOW_SECS = 900;

function toLocalISOString(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function BizJobCreate() {
  const navigate = useNavigate();
  const [positionTypes, setPositionTypes] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    position_type_id: '',
    salary_min: '',
    salary_max: '',
    start_time: '',
    end_time: '',
    note: '',
  });

  const minStartStr = useMemo(() => {
    const earliest = new Date(Date.now() + DEFAULT_NEGOTIATION_WINDOW_SECS * 1000);
    return toLocalISOString(earliest);
  }, []);
  const maxStartStr = useMemo(() => {
    const max = new Date(Date.now() + DEFAULT_JOB_START_WINDOW_HOURS * 3600_000);
    return toLocalISOString(max);
  }, []);
  const minEndStr = form.start_time || minStartStr;

  useEffect(() => {
    api.get('/position-types', { query: { limit: 100 } })
      .then((r) => setPositionTypes(r.results || []))
      .catch(() => {});
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const salaryMin = Number(form.salary_min);
    const salaryMax = Number(form.salary_max);
    const startDate = new Date(form.start_time);
    const endDate = new Date(form.end_time);
    const now = new Date();

    const negotiationDeadline = new Date(startDate.getTime() - DEFAULT_NEGOTIATION_WINDOW_SECS * 1000);
    const maxStart = new Date(now.getTime() + DEFAULT_JOB_START_WINDOW_HOURS * 3600_000);

    if (salaryMin < 0) { setError('Minimum salary cannot be negative.'); setSaving(false); return; }
    if (salaryMax < salaryMin) { setError('Maximum salary must be at least the minimum salary.'); setSaving(false); return; }
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) { setError('Please enter valid start and end times.'); setSaving(false); return; }
    if (startDate <= now) { setError('Start time must be in the future.'); setSaving(false); return; }
    if (now >= negotiationDeadline) {
      const mins = Math.ceil(DEFAULT_NEGOTIATION_WINDOW_SECS / 60);
      setError(`Start time is too soon. There must be at least ${mins} minutes before the job starts to allow for a negotiation window.`);
      setSaving(false); return;
    }
    if (startDate > maxStart) {
      setError(`Start time is too far in the future. Jobs must start within ${DEFAULT_JOB_START_WINDOW_HOURS / 24} days from now.`);
      setSaving(false); return;
    }
    if (endDate <= startDate) { setError('End time must be after start time.'); setSaving(false); return; }

    try {
      const body = {
        position_type_id: Number(form.position_type_id),
        salary_min: salaryMin,
        salary_max: salaryMax,
        start_time: startDate.toISOString(),
        end_time: endDate.toISOString(),
      };
      if (form.note.trim()) body.note = form.note.trim();
      await api.post('/businesses/me/jobs', body);
      navigate('/business/jobs');
    } catch (err) {
      if (err.status === 400) {
        setError('Could not create the job. The server rejected the request — an administrator may have adjusted the job start window or negotiation window. Please verify your times are within the allowed range.');
      } else if (err.status === 403) {
        setError('Only verified businesses can create job postings.');
      } else {
        setError(err.message);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="biz-job-create">
      <button className="back-link" onClick={() => navigate('/business/jobs')}>
        ← Back to jobs
      </button>
      <h1 className="bjc-title">Create Job Posting</h1>

      {error && <p className="form-error">{error}</p>}

      <form className="bjc-form" onSubmit={handleSubmit}>
        <label className="field">
          <span className="field-label">Position Type</span>
          <select name="position_type_id" className="bjc-select" value={form.position_type_id} onChange={handleChange} required>
            <option value="">Select a position type</option>
            {positionTypes.map((pt) => (
              <option key={pt.id} value={pt.id}>{pt.name}</option>
            ))}
          </select>
        </label>

        <div className="field-row">
          <label className="field">
            <span className="field-label">Min Salary ($/hr)</span>
            <input name="salary_min" type="number" min="0" step="0.01" value={form.salary_min} onChange={handleChange} required />
          </label>
          <label className="field">
            <span className="field-label">Max Salary ($/hr)</span>
            <input name="salary_max" type="number" min="0" step="0.01" value={form.salary_max} onChange={handleChange} required />
          </label>
        </div>

        <div className="field-row">
          <label className="field">
            <span className="field-label">Start Time</span>
            <input name="start_time" type="datetime-local" min={minStartStr} max={maxStartStr} value={form.start_time} onChange={handleChange} required />
            <span className="field-hint">At least {DEFAULT_NEGOTIATION_WINDOW_SECS / 60} min from now, within {DEFAULT_JOB_START_WINDOW_HOURS / 24} days</span>
          </label>
          <label className="field">
            <span className="field-label">End Time</span>
            <input name="end_time" type="datetime-local" min={minEndStr} value={form.end_time} onChange={handleChange} required />
            <span className="field-hint">Must be after start time</span>
          </label>
        </div>

        <label className="field">
          <span className="field-label">Note (optional)</span>
          <textarea name="note" className="bjc-textarea" value={form.note} onChange={handleChange} rows={3} placeholder="Any additional details…" />
        </label>

        <div className="bjc-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Creating…' : 'Create Posting'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/business/jobs')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
