import React, { useMemo, useState } from 'react';
import { ArrowUpDown } from 'lucide-react';
import Pagination from './Pagination';

export default function DataTable({
  columns,
  data,
  pageSize = 8,
  emptyMessage = 'No records match your current criteria.',
  rowKey = 'id',
}) {
  const [sortConfig, setSortConfig] = useState({ key: null, dir: 'asc' });
  const [page, setPage] = useState(1);

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;
    const copy = [...data];
    copy.sort((a, b) => {
      const col = columns.find((c) => c.key === sortConfig.key);
      const valA = col?.sortValue ? col.sortValue(a) : a[sortConfig.key];
      const valB = col?.sortValue ? col.sortValue(b) : b[sortConfig.key];
      if (valA === valB) return 0;
      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;
      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortConfig.dir === 'asc' ? valA - valB : valB - valA;
      }
      return sortConfig.dir === 'asc'
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });
    return copy;
  }, [data, sortConfig, columns]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = sortedData.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (key) => {
    setPage(1);
    setSortConfig((prev) => ({
      key,
      dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc',
    }));
  };

  return (
    <div>
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key}>
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        fontWeight: 700,
                        fontSize: 'inherit',
                        color: 'inherit',
                        textTransform: 'inherit',
                      }}
                    >
                      {col.label}
                      <ArrowUpDown size={13} />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={columns.length} style={{ textAlign: 'center', padding: '2.25rem 1rem', color: 'var(--color-text-muted)' }}>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginated.map((row) => (
                <tr key={typeof rowKey === 'function' ? rowKey(row) : row[rowKey]}>
                  {columns.map((col) => (
                    <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        currentPage={safePage}
        totalItems={sortedData.length}
        pageSize={pageSize}
        onPageChange={setPage}
      />
    </div>
  );
}
