import DataTable, { BarChart, StatusBadge } from '../components/DataTable';
import { PageHeader, Panel, StatCard } from '../components/Ui';
import { compactNumber, dateTime, money } from '../lib/format';
import { devices, kpis, merchant, salesSeries, transactions } from '../lib/mock';
import type { Transaction } from '../lib/mock';

const recent = transactions.slice(0, 5);

export default function Overview() {
  return (
    <>
      <PageHeader
        title={merchant.name}
        subtitle={`${merchant.id} · ${merchant.category} · settlement to ${merchant.settlementAccount}`}
        action={<span className="chip">Today</span>}
      />

      <div className="grid grid--4">
        <StatCard
          label="Sales today"
          value={money(kpis.salesToday)}
          hint={`${kpis.salesChangePct > 0 ? '▲' : '▼'} ${Math.abs(kpis.salesChangePct)}% vs yesterday`}
          tone="accent"
        />
        <StatCard
          label="Transactions"
          value={String(kpis.transactionsToday)}
          hint={`avg ticket ${money(kpis.averageTicket)}`}
        />
        <StatCard
          label="Available to settle"
          value={money(kpis.availableSettlement)}
          hint="cleared and reconciled"
        />
        <StatCard
          label="Pending settlement"
          value={money(kpis.pendingSettlement)}
          hint={`${kpis.commissionRatePct}% commission`}
          tone="warn"
        />
      </div>

      <div className="grid grid--2">
        <Panel title="Sales, last 7 days" action={<span className="muted">{compactNumber(salesSeries.reduce((sum, point) => sum + point.value, 0))} TZS</span>}>
          <BarChart data={salesSeries} />
        </Panel>

        <Panel title="Devices" action={<span className="muted">{devices.length} assigned</span>}>
          <ul className="list">
            {devices.map((device) => (
              <li key={device.id}>
                <span>
                  <b>{device.label}</b>
                  <span className="muted">{device.id}</span>
                </span>
                <StatusBadge status={device.status} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Recent payments" action={<a className="link" href="/transactions">View all</a>}>
        <DataTable<Transaction>
          rows={recent}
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
