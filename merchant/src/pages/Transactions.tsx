import { useMemo, useState } from 'react';
import DataTable, { StatusBadge } from '../components/DataTable';
import { PageHeader, Panel } from '../components/Ui';
import { dateTime, money } from '../lib/format';
import { transactions } from '../lib/mock';
import type { Transaction } from '../lib/mock';

const STATUSES = ['all', 'successful', 'pending', 'failed', 'cancelled'] as const;
type StatusFilter = (typeof STATUSES)[number];

export default function Transactions() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return transactions.filter((txn) => {
      const matchesStatus = status === 'all' || txn.status === status;
      const matchesQuery =
        needle.length === 0 ||
        [txn.reference, txn.card, txn.customer, txn.device].some((value) =>
          value.toLowerCase().includes(needle),
        );
      return matchesStatus && matchesQuery;
    });
  }, [query, status]);

  const total = rows.reduce((sum, txn) => sum + (txn.status === 'successful' ? txn.amount : 0), 0);

  return (
    <>
      <PageHeader
        title="Transactions"
        subtitle={`${rows.length} of ${transactions.length} payments · ${money(total)} collected`}
      />

      <Panel
        title="Payments"
        action={
          <div className="filters">
            <input
              className="input"
              type="search"
              placeholder="Search reference, card, customer…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search transactions"
            />
            <select
              className="input"
              value={status}
              onChange={(event) => setStatus(event.target.value as StatusFilter)}
              aria-label="Filter by status"
            >
              {STATUSES.map((value) => (
                <option key={value} value={value}>
                  {value === 'all' ? 'All statuses' : value}
                </option>
              ))}
            </select>
          </div>
        }
      >
        <DataTable<Transaction>
          rows={rows}
          empty="No payments match this filter."
          columns={[
            { key: 'ref', label: 'Reference', render: (row) => <code className="mono">{row.reference}</code> },
            { key: 'card', label: 'Card', render: (row) => row.card },
            { key: 'customer', label: 'Customer', render: (row) => row.customer },
            { key: 'device', label: 'Device', render: (row) => <span className="muted">{row.device}</span> },
            { key: 'amount', label: 'Amount', align: 'right', render: (row) => money(row.amount) },
            { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            { key: 'at', label: 'Time', align: 'right', render: (row) => <span className="muted">{dateTime(row.at)}</span> },
          ]}
        />
      </Panel>
    </>
  );
}
