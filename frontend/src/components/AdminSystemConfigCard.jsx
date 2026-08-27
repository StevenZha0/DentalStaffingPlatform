// This file is generated with cursor.

import '../pages/AdminCommon.css';

export default function AdminSystemConfigCard({
  title,
  currentValue,
  unit,
  inputValue,
  onInputChange,
  onSave,
}) {
  const unitSuffix = unit ? ` ${unit}` : '';
  return (
    <article className="admin-entity-card admin-card">
      <h3 className="admin-card-title">{title}</h3>
      <p className="admin-meta">
        <strong>Current:</strong> {currentValue ?? 'N/A'}{currentValue != null ? unitSuffix : ''}
      </p>
      <div className="admin-form-inline">
      {<span className="admin-meta">Reset</span>}
        <input
          className="admin-input"
          type="number"
          value={inputValue}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder={unit ? `Value in ${unit}` : undefined}
        />
        <button className="btn btn-secondary btn-small" onClick={onSave}>
          Save
        </button>
      </div>
    </article>
  );
}
