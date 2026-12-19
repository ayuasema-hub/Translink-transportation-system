import React from 'react';
import SearchBar from './SearchBar';

export default function FilterPanel({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  actions = null,
}) {
  return (
    <div
      className="card mb-4"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '0.85rem',
        padding: '1rem 1.15rem',
      }}
    >
      {onSearchChange && (
        <SearchBar
          value={searchValue}
          onChange={onSearchChange}
          placeholder={searchPlaceholder}
        />
      )}

      {filters.map((f) => (
        <select
          key={f.name}
          aria-label={f.label}
          className="form-control"
          style={{ width: 'auto', minWidth: '155px' }}
          value={f.value}
          onChange={(e) => f.onChange(e.target.value)}
        >
          {f.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ))}

      {actions && <div className="flex items-center gap-2" style={{ marginLeft: 'auto' }}>{actions}</div>}
    </div>
  );
}
