import DataTable, { StatusBadge } from '../components/DataTable';
import { PageHeader, Panel, StatCard } from '../components/Ui';
import { money } from '../lib/format';
import { kpis, settlements } from '../lib/mock';
import type { Settlement } from '../lib/mock';

const gross = settlements.reduce((sum, settlement) => sum + settlement.gross, 0);
const net = settlements.reduce((sum, settlement) => sum + settlement.net, 0);

export default function Settlements() {
  return (
    <>
      <PageHeader
        title="Settlements"
        subtitle="Payouts to merchants through Selcom, reconciled before they are marked paid."
      />

      <div className="grid grid--3">
        <StatCard label="In this batch" value={money(gross)} hint={`${settlements.length} settlements`} />
        <StatCard label="Merchant net" value={money(net)} hint="after commission and fees" tone="accent" />
        <StatCard label="In flight" value={String(kpis.settlementsPending)} hint="pending or processing" tone="warn" />
      </div>

      <Panel title="Settlement queue">
        <DataTable<Settlement>
          rows={settlements}
          columns={[
            { key: 'id', label: 'Settlement', render: (row) => <code className="mono">{row.id}</code> },
            {
              key: 'merchant',
              label: 'Merchant',
              render: (row) => (
                <span>
                  <b>{row.merchant}</b> <span className="muted">· {row.merchantId}</span>
                </span>
              ),
            },
            { key: 'period', label: 'Period', render: (row) => row.period },
            { key: 'gross', label: 'Gross', align: 'right', render: (row) => money(row.gross) },
            { key: 'net', label: 'Net', align: 'right', render: (row) => <b>{money(row.net)}</b> },
            { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
          ]}
        />
      </Panel>
    </>
  );
}
