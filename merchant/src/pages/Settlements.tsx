import DataTable, { StatusBadge } from '../components/DataTable';
import { PageHeader, Panel, StatCard } from '../components/Ui';
import { dateTime, money } from '../lib/format';
import { kpis, settlements } from '../lib/mock';
import type { Settlement } from '../lib/mock';

const paidTotal = settlements
  .filter((settlement) => settlement.status === 'paid')
  .reduce((sum, settlement) => sum + settlement.net, 0);

export default function Settlements() {
  return (
    <>
      <PageHeader
        title="Settlements"
        subtitle="Gross sales, minus commission and fees, paid to your verified settlement account."
      />

      <div className="grid grid--3">
        <StatCard label="Available to settle" value={money(kpis.availableSettlement)} tone="accent" />
        <StatCard label="Pending" value={money(kpis.pendingSettlement)} hint="awaiting reconciliation" tone="warn" />
        <StatCard label="Paid this month" value={money(paidTotal)} hint={`commission ${money(kpis.commissionMonth)}`} />
      </div>

      <Panel title="Settlement history">
        <DataTable<Settlement>
          rows={settlements}
          columns={[
            { key: 'id', label: 'Settlement', render: (row) => <code className="mono">{row.id}</code> },
            { key: 'period', label: 'Period', render: (row) => row.period },
            { key: 'gross', label: 'Gross', align: 'right', render: (row) => money(row.gross) },
            { key: 'commission', label: 'Commission', align: 'right', render: (row) => <span className="muted">−{money(row.commission)}</span> },
            { key: 'fees', label: 'Fees', align: 'right', render: (row) => <span className="muted">−{money(row.fees)}</span> },
            { key: 'net', label: 'Net', align: 'right', render: (row) => <b>{money(row.net)}</b> },
            { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            {
              key: 'paidAt',
              label: 'Paid',
              align: 'right',
              render: (row) => <span className="muted">{row.paidAt ? dateTime(row.paidAt) : '—'}</span>,
            },
          ]}
        />
      </Panel>
    </>
  );
}
