import React from 'react';

export default function ReportChart({ title, subtitle, items = [], formatValue = (v) => v }) {
  const maxVal = Math.max(1, ...items.map((item) => Number(item.value) || 0));

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">{title}</h3>
          {subtitle && <p className="text-xs text-muted mt-1">{subtitle}</p>}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-muted">No chart data available.</p>
      ) : (
        <div className="bar-chart">
          {items.map((item) => {
            const pct = Math.round(((Number(item.value) || 0) / maxVal) * 100);
            return (
              <div key={item.label} className="bar-row">
                <span className="font-semibold" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.label}>
                  {item.label}
                </span>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${item.tone || ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-sm font-semibold" style={{ textAlign: 'right' }}>
                  {formatValue(item.value)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
