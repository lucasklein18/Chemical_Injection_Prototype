import { useEffect, useMemo, useState, type ReactNode } from 'react';

interface PaginatedTableProps {
  title: string;
  headers: string[];
  rows: string[][];
  pageSize?: number;
  toolbar?: ReactNode;
  emptyMessage?: string;
}

export function PaginatedTable({
  title,
  headers,
  rows,
  pageSize = 10,
  toolbar,
  emptyMessage = 'No readings to display.',
}: PaginatedTableProps) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));

  useEffect(() => {
    setPage(1);
  }, [rows, pageSize]);

  const safePage = Math.min(page, totalPages);

  const pageRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return rows.slice(start, start + pageSize);
  }, [rows, safePage, pageSize]);

  return (
    <div className="panel">
      <div className="panel-header">
        <h3>{title}</h3>
        {toolbar}
      </div>
      <div className="panel-body panel-body-compact">
        <div className="table-scroll-pane">
          {rows.length === 0 ? (
            <p className="muted">{emptyMessage}</p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  {headers.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row, idx) => (
                  <tr key={`${safePage}-${idx}`}>
                    {row.map((cell, cIdx) => (
                      <td key={`${idx}-${cIdx}`}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="pagination-bar">
          <span className="muted">
            {rows.length} reading(s) · page {safePage} of {totalPages}
          </span>
          <div className="row">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
