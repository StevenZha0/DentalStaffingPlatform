// This file is generated with cursor.

import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import AdminSystemConfigCard from '../components/AdminSystemConfigCard';
import './AdminCommon.css';

export default function AdminSystemConfig() {
  const [resetCooldown, setResetCooldown] = useState('');
  const [negotiationWindow, setNegotiationWindow] = useState('');
  const [jobStartWindow, setJobStartWindow] = useState('');
  const [availabilityTimeout, setAvailabilityTimeout] = useState('');
  const [currentValues, setCurrentValues] = useState(null);
  const [loadingCurrent, setLoadingCurrent] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadCurrentConfig() {
    try {
      setLoadingCurrent(true);
      const res = await api.get('/system');
      setCurrentValues(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingCurrent(false);
    }
  }

  useEffect(() => {
    loadCurrentConfig();
  }, []);
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(''), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  async function updateConfig(path, body, label) {
    setError('');
    setMessage('');
    try {
      await api.patch(path, body);
      setMessage(`${label} updated.`);
      await loadCurrentConfig();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h1 className="admin-page-title">System Configuration</h1>
      <p className="admin-page-lead">Update system-wide operational values.</p>

      {loadingCurrent ? (
        <p className="admin-meta">Loading current values...</p>
      ) : (
        <p className="admin-meta">
          Current values are shown under each setting.
        </p>
      )}

      {message && <p className="admin-success">{message}</p>}
      {error && <p className="admin-error">{error}</p>}

      <div className="admin-grid">
        <AdminSystemConfigCard
          title="Reset Cooldown"
          currentValue={currentValues?.reset_cooldown}
          unit="seconds"
          inputValue={resetCooldown}
          onInputChange={setResetCooldown}
          onSave={() => updateConfig('/system/reset-cooldown', { reset_cooldown: Number(resetCooldown) }, 'Reset cooldown')}
        />

        <AdminSystemConfigCard
          title="Negotiation Window"
          currentValue={currentValues?.negotiation_window}
          unit="seconds"
          inputValue={negotiationWindow}
          onInputChange={setNegotiationWindow}
          onSave={() => updateConfig('/system/negotiation-window', { negotiation_window: Number(negotiationWindow) }, 'Negotiation window')}
        />

        <AdminSystemConfigCard
          title="Job Start Window"
          currentValue={currentValues?.job_start_window}
          unit="hours"
          inputValue={jobStartWindow}
          onInputChange={setJobStartWindow}
          onSave={() => updateConfig('/system/job-start-window', { job_start_window: Number(jobStartWindow) }, 'Job start window')}
        />

        <AdminSystemConfigCard
          title="Availability Timeout"
          currentValue={currentValues?.availability_timeout}
          unit="seconds"
          inputValue={availabilityTimeout}
          onInputChange={setAvailabilityTimeout}
          onSave={() => updateConfig('/system/availability-timeout', { availability_timeout: Number(availabilityTimeout) }, 'Availability timeout')}
        />
      </div>
    </div>
  );
}
