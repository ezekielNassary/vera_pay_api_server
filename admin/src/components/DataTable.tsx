import type { ReactNode } from 'react';

export type Column<T> = {
  key: string;
  label: string;
  align?: 'right';
  render: (row: T) => ReactNode;
};

export default function DataTable<T>({
  columns,
  rows,
  empty = 'Nothing to show yet.',
}: {
  columns: Column<T>[];
  rows: T[];
  empty?: string;
}) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} className={column.align === 'right' ? 'is-right' : undefined}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="table__empty">
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row, index) => (
              <tr key={index}>
                {columns.map((column) => (
                  <td key={column.key} className={column.align === 'right' ? 'is-right' : undefined}>
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

const TONES: Record<string, string> = {
  successful: 'ok',
  paid: 'ok',
  completed: 'ok',
  active: 'ok',
  online: 'ok',
  pending: 'warn',
  processing: 'warn',
  scheduled: 'warn',
  suspended: 'warn',
  failed: 'bad',
  cancelled: 'bad',
  blocked: 'bad',
  offline: 'bad',
};

export function StatusBadge({ status }: { status: string }) {
  const tone = TONES[status.toLowerCase()] ?? 'neutral';
  return <span className={`badge badge--${tone}`}>{status}</span>;
}

export function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((point) => point.value), 1);

  return (
    <div className="chart" role="img" aria-label="Daily sales">
      {data.map((point) => (
        <div className="chart__col" key={point.label}>
          <div className="chart__track">
            <div
              className="chart__bar"
              style={{ height: `${Math.max(6, Math.round((point.value / max) * 100))}%` }}
            />
          </div>
          <span className="chart__label">{point.label}</span>
        </div>
      ))}
    </div>
  );
}
