// This file is generated with cursor.
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../utils/api';
import './AdminCommon.css';

const statusBadge = (s) => {
  const map = { approved: 'badge-success', rejected: 'badge-danger', submitted: 'badge-info', revised: 'badge-info', created: 'badge-muted' };
  return map[s] || 'badge-muted';
};

export default function AdminQualificationReview() {
  const { qualificationId } = useParams();
  const navigate = useNavigate();
  const [qualification, setQualification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [decision, setDecision] = useState('approved');

  useEffect(() => {
    let mounted = true;
    api.get(`/qualifications/${qualificationId}`)
      .then((res) => { if (mounted) setQualification(res); })
      .catch((err) => { if (mounted) setError(err.message); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [qualificationId]);

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  async function setStatus(status) {
    setMessage('');
    setError('');
    try {
      const updated = await api.patch(`/qualifications/${qualificationId}`, { status });
      setQualification(updated);
      setMessage(`Request ${status}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="admin-meta" style={{ padding: '32px 0', textAlign: 'center' }}>Loading qualification…</div>;
  if (error && !qualification) return <p className="admin-error">{error}</p>;
  if (!qualification) return <p className="admin-meta">No qualification found.</p>;

  const docHref = qualification.document
    ? `${api.API_BASE}${qualification.document}`
    : null;

  return (
    <div className="admin-detail">
      <button className="back-link" onClick={() => navigate('/admin/qualifications')}>← Back to queue</button>

      <div className="admin-detail-header">
        <h1 className="admin-detail-title">Qualification Review</h1>
        <span className={`badge ${statusBadge(qualification.status)}`}>
          {qualification.status}
        </span>
      </div>

      {message && <p className="admin-success">{message}</p>}
      {error && <p className="admin-error">{error}</p>}

      <div className="admin-info-grid">
        <div className="admin-info-item">
          <span className="admin-info-label">Qualification ID</span>
          <span className="admin-info-value">{qualification.id}</span>
        </div>
        <div className="admin-info-item">
          <span className="admin-info-label">User</span>
          <span className="admin-info-value">
            {qualification.user.first_name} {qualification.user.last_name} (ID: {qualification.user.id})
          </span>
        </div>
        <div className="admin-info-item">
          <span className="admin-info-label">Position Type</span>
          <span className="admin-info-value">{qualification.position_type.name}</span>
        </div>
        <div className="admin-info-item">
          <span className="admin-info-label">Updated</span>
          <span className="admin-info-value">{new Date(qualification.updatedAt).toLocaleString()}</span>
        </div>
      </div>

      {qualification.position_type.description && (
        <div className="admin-detail-section">
          <span className="admin-info-label">Position Description</span>
          <p>{qualification.position_type.description}</p>
        </div>
      )}

      {qualification.note && (
        <div className="admin-detail-section">
          <span className="admin-info-label">Note</span>
          <p>{qualification.note}</p>
        </div>
      )}

      {qualification.document && (
        <div className="admin-detail-section">
          <span className="admin-info-label">Document</span>
          <p>
            <a href={docHref} target="_blank" rel="noreferrer">View document →</a>
          </p>
        </div>
      )}

      <div className="admin-detail-actions">
        <select
          className="admin-select"
          value={decision}
          onChange={(e) => setDecision(e.target.value)}
        >
          <option value="approved">Approve</option>
          <option value="rejected">Reject</option>
        </select>
        <button
          className={`btn ${decision === 'approved' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setStatus(decision)}
        >
          Apply Decision
        </button>
      </div>
    </div>
  );
}
