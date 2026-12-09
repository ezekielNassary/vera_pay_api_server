import DataTable, { BarChart, StatusBadge } from '../components/DataTable';
import { PageHeader, Panel, StatCard } from '../components/Ui';
import { compactNumber, money } from '../lib/format';
import { attention, gmvSeries, kpis, merchants } from '../lib/mock';
import type { Merchant } from '../lib/mock';

export default function Overview() {
  return (
    <>
      <PageHeader
        title="Platform overview"
        subtitle="Everything moving through VeraPay right now — merchants, devices and money."
        action={<span className="chip">Live · demo data</span>}
      />

      <div className="grid grid--4">
        <StatCard
          label="GMV today"
          value={money(kpis.gmvToday)}
          hint={`▲ ${kpis.gmvChangePct}% vs yesterday`}
          tone="accent"
        />
        <StatCard
          label="Merchants"
          value={String(kpis.merchantsTotal)}
          hint={`${kpis.merchantsActive} active · ${kpis.merchantsPending} pending`}
        />
        <StatCard
          label="Devices"
          value={String(kpis.devicesTotal)}
          hint={`${kpis.devicesOnline} online now`}
        />
        <StatCard
          label="Commission, month"
          value={money(kpis.commissionMonth)}
          hint={`${kpis.settlementsPending} settlements in flight`}
          tone="warn"
        />
      </div>

      <div className="grid grid--2">
        <Panel
          title="GMV, last 7 days"
          action={<span className="muted">{compactNumber(gmvSeries.reduce((sum, point) => sum + point.value, 0))} TZS</span>}
        >
          <BarChart data={gmvSeries} />
        </Panel>

        <Panel title="Needs attention" action={<span className="muted">{attention.length} items</span>}>
          <ul className="list">
            {attention.map((item) => (
              <li key={item.id}>
                <span>
                  <b>{item.label}</b>
                  <span className="muted">{item.detail}</span>
                </span>
                <span className="chip">Review</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Recent merchant applications" action={<a className="link" href="/merchants">All merchants</a>}>
        <DataTable<Merchant>
          rows={merchants.slice(0, 5)}
          columns={[
            { key: 'id', label: 'Merchant ID', render: (row) => <code className="mono">{row.id}</code> },
            { key: 'name', label: 'Business', render: (row) => <b>{row.name}</b> },
            { key: 'category', label: 'Category', render: (row) => <span className="muted">{row.category}</span> },
            { key: 'city', label: 'City', render: (row) => row.city },
            { key: 'devices', label: 'Devices', align: 'right', render: (row) => String(row.devices) },
            { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            { key: 'joined', label: 'Joined', align: 'right', render: (row) => <span className="muted">{row.joined}</span> },
          ]}
        />
      </Panel>
    </>
  );
}
