import { useMemo, useState } from 'react';
import DataTable, { StatusBadge } from '../components/DataTable';
import { PageHeader, Panel } from '../components/Ui';
import { dateTime, money } from '../lib/format';
import { transactions } from '../lib/mock';
import type { Transaction } from '../lib/mock';

export default function Transactions() {
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return transactions;
    return transactions.filter((txn) =>
      [txn.reference, txn.merchant, txn.merchantId, txn.card].some((value) =>
        value.toLowerCase().includes(needle),
      ),
    );
  }, [query]);

  const collected = rows
    .filter((txn) => txn.status === 'successful')
    .reduce((sum, txn) => sum + txn.amount, 0);

  return (
    <>
      <PageHeader
        title="Transactions"
        subtitle={`Every payment on the network · ${money(collected)} in the rows below`}
      />

      <Panel
        title="Network payments"
        action={
          <input
            className="input"
            type="search"
            placeholder="Search reference, merchant, card…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search transactions"
          />
        }
      >
        <DataTable<Transaction>
          rows={rows}
          empty="No payments match this search."
          columns={[
            { key: 'ref', label: 'Reference', render: (row) => <code className="mono">{row.reference}</code> },
            {
              key: 'merchant',
              label: 'Merchant',
              render: (row) => (
                <span>
                  <b>{row.merchant}</b> <span className="muted">· {row.merchantId}</span>
                </span>
              ),
            },
            { key: 'card', label: 'Card', render: (row) => row.card },
            { key: 'amount', label: 'Amount', align: 'right', render: (row) => money(row.amount) },
            { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            { key: 'at', label: 'Time', align: 'right', render: (row) => <span className="muted">{dateTime(row.at)}</span> },
          ]}
        />
      </Panel>
    </>
  );
}
