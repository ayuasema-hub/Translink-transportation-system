import React from 'react';

export default function DateTimePicker({
  label,
  name,
  value,
  onChange,
  error,
  hint,
  required = false,
  min,
  type = 'datetime-local',
}) {
  return (
    <div className="form-group">
      {label && (
        <label htmlFor={name} className="form-label">
          {label} {required && <span style={{ color: 'var(--color-danger)' }}>*</span>}
        </label>
      )}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        min={min}
        className={`form-control ${error ? 'has-error' : ''}`}
      />
      {error && <span className="form-error">{error}</span>}
      {!error && hint && <span className="form-hint">{hint}</span>}
    </div>
  );
}
