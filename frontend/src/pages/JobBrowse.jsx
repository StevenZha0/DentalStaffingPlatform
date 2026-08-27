// This file is generated with cursor.

import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import './JobBrowse.css';

const SORT_OPTIONS = [
  { value: 'start_time', label: 'Start Time' },
  { value: 'updatedAt', label: 'Last Updated' },
  { value: 'salary_min', label: 'Min Salary' },
  { value: 'salary_max', label: 'Max Salary' },
  { value: 'distance', label: 'Distance' },
  { value: 'eta', label: 'ETA' },
];

const LIMIT = 5;

export default function JobBrowse() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [sort, setSort] = useState('start_time');
  const [order, setOrder] = useState('asc');
  const [positionTypeId, setPositionTypeId] = useState('');
  const [lat, setLat] = useState('');
  const [lon, setLon] = useState('');
  const [useLocation, setUseLocation] = useState(false);

  const [positionTypes, setPositionTypes] = useState([]);
  const [qualCount, setQualCount] = useState(null);

  useEffect(() => {
    api.get('/position-types', { query: { limit: 100 } })
      .then((res) => setPositionTypes(res.results || []))
      .catch(() => {});
    api.get('/users/me/qualifications', { query: { limit: 1 } })
      .then((res) => setQualCount(res.results?.filter((q) => q.status === 'approved').length ?? 0))
      .catch(() => {});
  }, []);

  const needsLocation = sort === 'distance' || sort === 'eta';
  const hasLocation = useLocation && lat && lon;

  const fetchJobs = useCallback(async (p = 1) => {
    setLoading(true);
    setError('');
    if (needsLocation && !hasLocation) {
      setError('Please enter your latitude and longitude (or click Detect) to sort by ' + (sort === 'distance' ? 'Distance' : 'ETA') + '.');
      setLoading(false);
      return;
    }
    try {
      const query = { page: p, limit: LIMIT, sort, order };
      if (positionTypeId) query.position_type_id = positionTypeId;
      if (hasLocation) {
        query.lat = lat;
        query.lon = lon;
      }
      const res = await api.get('/jobs', { query });
      setJobs(res.results || []);
      setCount(typeof res.count === 'number' ? res.count : 0);
      setPage(p);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [sort, order, positionTypeId, needsLocation, hasLocation, lat, lon]);

  useEffect(() => { fetchJobs(1); }, [fetchJobs]);

  function handleDetectLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(String(pos.coords.latitude));
        setLon(String(pos.coords.longitude));
        setUseLocation(true);
      },
      () => { setError('Could not detect location.'); }
    );
  }

  const totalPages = Math.max(1, Math.ceil(count / LIMIT));

  function fmtTime(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  }

  return (
    <div className="job-browse">
      <h1 className="jb-title">Browse Jobs</h1>
      <p className="jb-lead">
        Open positions that match your approved qualifications.
      </p>

      {/* Filters */}
      <div className="jb-filters">
        <label className="jb-filter">
          <span className="jb-filter-label">Position Type</span>
          <select
            className="jb-select"
            value={positionTypeId}
            onChange={(e) => setPositionTypeId(e.target.value)}
          >
            <option value="">All</option>
            {positionTypes.map((pt) => (
              <option key={pt.id} value={pt.id}>{pt.name}</option>
            ))}
          </select>
        </label>

        <label className="jb-filter">
          <span className="jb-filter-label">Sort by</span>
          <select
            className="jb-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            {SORT_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </label>

        <label className="jb-filter">
          <span className="jb-filter-label">Order</span>
          <select
            className="jb-select"
            value={order}
            onChange={(e) => setOrder(e.target.value)}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </label>

        <div className="jb-location-group">
          <label className="jb-filter">
            <span className="jb-filter-label">Latitude</span>
            <input
              className="jb-input"
              type="number"
              step="any"
              value={lat}
              onChange={(e) => { setLat(e.target.value); setUseLocation(true); }}
              placeholder="e.g. 43.66"
            />
          </label>
          <label className="jb-filter">
            <span className="jb-filter-label">Longitude</span>
            <input
              className="jb-input"
              type="number"
              step="any"
              value={lon}
              onChange={(e) => { setLon(e.target.value); setUseLocation(true); }}
              placeholder="e.g. -79.40"
            />
          </label>
          <button
            type="button"
            className="btn btn-secondary btn-small jb-detect-btn"
            onClick={handleDetectLocation}
          >
            Detect
          </button>
          {useLocation && (
            <button
              type="button"
              className="btn btn-ghost btn-small"
              onClick={() => { setLat(''); setLon(''); setUseLocation(false); }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Error */}
      {error && <p className="jb-error">{error}</p>}

      {/* Results */}
      {loading ? (
        <p className="jb-loading">Loading jobs…</p>
      ) : jobs.length === 0 ? (
        <div className="jb-empty">
          <p>No matching jobs found.</p>
          {qualCount === 0 && (
            <p className="jb-empty-hint">
              You need at least one approved qualification to see job postings.{' '}
              <button className="inline-link" onClick={() => navigate('/user/qualifications')}>
                Manage qualifications →
              </button>
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="jb-list">
            {jobs.map((job) => (
              <article
                key={job.id}
                className="jb-card"
                onClick={() => navigate(`/user/jobs/${job.id}${useLocation && lat && lon ? `?lat=${lat}&lon=${lon}` : ''}`)}
              >
                <div className="jb-card-top">
                  <span className="jb-card-position">
                    {job.position_type?.name}
                  </span>
                  <span className="badge badge-success">{job.status}</span>
                </div>
                <span className="jb-card-business">
                  {job.business?.business_name}
                </span>
                <div className="jb-card-details">
                  <span className="jb-detail">
                    ${job.salary_min}–${job.salary_max}/hr
                  </span>
                  <span className="jb-detail">
                    {fmtTime(job.start_time)} — {fmtTime(job.end_time)}
                  </span>
                  {job.distance != null && (
                    <span className="jb-detail">
                      {job.distance.toFixed(1)} km
                    </span>
                  )}
                  {job.eta != null && (
                    <span className="jb-detail">
                      ~{Math.round(job.eta)} min
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          <div className="pagination">
            <button
              className="btn btn-secondary btn-small"
              disabled={page <= 1}
              onClick={() => fetchJobs(page - 1)}
            >
              Prev
            </button>
            <span className="pagination-status">
              Page {page} of {totalPages} ({count} total)
            </span>
            <button
              className="btn btn-secondary btn-small"
              disabled={page >= totalPages}
              onClick={() => fetchJobs(page + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
