// This file is generated with cursor.

import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../utils/api';
import './Qualifications.css';

const STATUS_LABELS = {
  created: 'Draft',
  submitted: 'Submitted',
  approved: 'Approved',
  rejected: 'Rejected',
  revised: 'Revised',
};

const STATUS_BADGE = {
  created: 'badge-muted',
  submitted: 'badge-info',
  approved: 'badge-success',
  rejected: 'badge-danger',
  revised: 'badge-warning',
};

export default function Qualifications() {
  const [positionTypes, setPositionTypes] = useState([]);
  const [ptPage, setPtPage] = useState(1);
  const [ptCount, setPtCount] = useState(0);
  const [qualifications, setQualifications] = useState([]);
  const [qPage, setQPage] = useState(1);
  const [qCount, setQCount] = useState(0);
  const [allQualifications, setAllQualifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [actionErr, setActionErr] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [editNote, setEditNote] = useState('');
  const docRef = useRef(null);
  const [uploadingId, setUploadingId] = useState(null);

  const PT_LIMIT = 5;
  const Q_LIMIT = 5;

  const loadData = useCallback(async (ptP = 1, qP = 1) => {
    try {
      const [ptRes, qRes, allQRes] = await Promise.all([
        api.get('/position-types', { query: { page: ptP, limit: PT_LIMIT } }),
        api.get('/users/me/qualifications', { query: { page: qP, limit: Q_LIMIT } }),
        api.get('/users/me/qualifications'),
      ]);
      setPositionTypes(ptRes.results || []);
      setPtCount(ptRes.count || 0);
      setPtPage(ptP);
      setQualifications(qRes.results || []);
      setQCount(qRes.count || 0);
      setQPage(qP);
      setAllQualifications(allQRes.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const qualByPt = {};
  for (const q of allQualifications) {
    qualByPt[q.position_type.id] = q;
  }

  async function createQualification(positionTypeId) {
    setActionErr('');
    setActionMsg('');
    try {
      await api.post('/qualifications', { position_type_id: positionTypeId });
      setActionMsg('Qualification request created.');
      await loadData(ptPage, qPage);
    } catch (err) {
      setActionErr(err.message);
    }
  }

  async function updateStatus(qualId, newStatus) {
    setActionErr('');
    setActionMsg('');
    try {
      await api.patch(`/qualifications/${qualId}`, { status: newStatus });
      setActionMsg(`Status updated to ${STATUS_LABELS[newStatus]}.`);
      await loadData(ptPage, qPage);
    } catch (err) {
      setActionErr(err.message);
    }
  }

  async function saveNote(qualId) {
    setActionErr('');
    setActionMsg('');
    try {
      await api.patch(`/qualifications/${qualId}`, { note: editNote });
      setActionMsg('Note saved.');
      await loadData(ptPage, qPage);
    } catch (err) {
      setActionErr(err.message);
    }
  }

  async function uploadDocument(qualId, file) {
    setUploadingId(qualId);
    setActionErr('');
    setActionMsg('');
    try {
      await api.upload(`/qualifications/${qualId}/document`, file);
      setActionMsg('Document uploaded.');
      await loadData(ptPage, qPage);
    } catch (err) {
      setActionErr(err.message);
    } finally {
      setUploadingId(null);
    }
  }

  function toggleExpand(qualId, note) {
    if (expandedId === qualId) {
      setExpandedId(null);
    } else {
      setExpandedId(qualId);
      setEditNote(note || '');
    }
  }

  const ptTotalPages = Math.max(1, Math.ceil(ptCount / PT_LIMIT));
  const qTotalPages = Math.max(1, Math.ceil(qCount / Q_LIMIT));

  if (loading) return <div className="q-loading">Loading…</div>;
  if (error) return <div className="q-error">{error}</div>;

  return (
    <div className="qualifications-page">
      <h1 className="q-title">Qualifications</h1>
      <p className="q-lead">
        Apply for position types to get qualified, then browse matching jobs.
      </p>

      {actionMsg && <p className="q-msg q-msg-success">{actionMsg}</p>}
      {actionErr && <p className="q-msg q-msg-error">{actionErr}</p>}

      {/* My qualifications */}
      {qCount > 0 && (
        <section className="q-section">
          <h2 className="q-section-title">My Qualification Requests</h2>
          <div className="q-list">
            {qualifications.map((q) => (
              <div key={q.id} className="q-card">
                <div className="q-card-header" onClick={() => toggleExpand(q.id, q.note)}>
                  <span className={`badge ${STATUS_BADGE[q.status]}`}>
                    {STATUS_LABELS[q.status]}
                  </span>
                  <span className="q-card-name">{q.position_type.name}</span>
                  <span className="q-card-date">
                    {new Date(q.updatedAt).toLocaleDateString()}
                  </span>
                  <span className="q-card-toggle">
                    {expandedId === q.id ? '▾' : '▸'}
                  </span>
                </div>

                {expandedId === q.id && (
                  <div className="q-card-body">
                    {/* Document */}
                    <div className="q-card-row">
                      <span className="q-card-label">Document:</span>
                      {q.document ? (
                        <a
                          href={`${api.API_BASE}${q.document}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="up-file-link"
                        >
                          View document
                        </a>
                      ) : (
                        <span className="q-muted">None uploaded</span>
                      )}
                      <button
                        className="btn btn-secondary btn-small"
                        onClick={() => docRef.current?.click()}
                        disabled={uploadingId === q.id}
                      >
                        {uploadingId === q.id ? 'Uploading…' : 'Upload PDF'}
                      </button>
                      <input
                        ref={docRef}
                        type="file"
                        accept="application/pdf"
                        hidden
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) uploadDocument(q.id, file);
                          e.target.value = '';
                        }}
                      />
                    </div>

                    {/* Note */}
                    <div className="q-card-row q-card-row-note">
                      <label className="q-card-label">Note:</label>
                      <textarea
                        className="q-note-input"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        rows={2}
                      />
                      <button
                        className="btn btn-secondary btn-small"
                        onClick={() => saveNote(q.id)}
                      >
                        Save Note
                      </button>
                    </div>

                    {/* Status actions */}
                    <div className="q-card-actions">
                      {q.status === 'created' && (
                        <button
                          className="btn btn-primary btn-small"
                          onClick={() => updateStatus(q.id, 'submitted')}
                        >
                          Submit for Review
                        </button>
                      )}
                      {(q.status === 'approved' || q.status === 'rejected') && (
                        <button
                          className="btn btn-secondary btn-small"
                          onClick={() => updateStatus(q.id, 'revised')}
                        >
                          Revise &amp; Resubmit
                        </button>
                      )}
                      {q.status === 'submitted' && (
                        <span className="q-muted">Waiting for admin review…</span>
                      )}
                      {q.status === 'revised' && (
                        <span className="q-muted">Revision submitted, awaiting review…</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="pagination">
            <button
              className="btn btn-secondary btn-small"
              disabled={qPage <= 1}
              onClick={() => loadData(ptPage, qPage - 1)}
            >
              Prev
            </button>
            <span className="pagination-status">
              Page {qPage} of {qTotalPages}
            </span>
            <button
              className="btn btn-secondary btn-small"
              disabled={qPage >= qTotalPages}
              onClick={() => loadData(ptPage, qPage + 1)}
            >
              Next
            </button>
          </div>
        </section>
      )}

      {/* Position types */}
      <section className="q-section">
        <h2 className="q-section-title">Position Types</h2>
        <div className="q-list">
          {positionTypes.map((pt) => {
            const existing = qualByPt[pt.id];
            return (
              <div key={pt.id} className="q-pt-card">
                <div className="q-pt-info">
                  <span className="q-pt-name">{pt.name}</span>
                  <span className="q-pt-desc">{pt.description}</span>
                </div>
                <div className="q-pt-action">
                  {existing ? (
                    <span className={`badge ${STATUS_BADGE[existing.status]}`}>
                      {STATUS_LABELS[existing.status]}
                    </span>
                  ) : (
                    <button
                      className="btn btn-primary btn-small"
                      onClick={() => createQualification(pt.id)}
                    >
                      Apply
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="pagination">
          <button
            className="btn btn-secondary btn-small"
            disabled={ptPage <= 1}
            onClick={() => loadData(ptPage - 1, qPage)}
          >
            Prev
          </button>
          <span className="pagination-status">
            Page {ptPage} of {ptTotalPages}
          </span>
          <button
            className="btn btn-secondary btn-small"
            disabled={ptPage >= ptTotalPages}
            onClick={() => loadData(ptPage + 1, qPage)}
          >
            Next
          </button>
        </div>
      </section>
    </div>
  );
}
