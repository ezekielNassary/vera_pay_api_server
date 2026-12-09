import DataTable, { StatusBadge } from '../components/DataTable';
import { PageHeader, Panel, StatCard } from '../components/Ui';
import { dateTime } from '../lib/format';
import { devices } from '../lib/mock';
import type { Device } from '../lib/mock';

const online = devices.filter((device) => device.status === 'online').length;

export default function Devices() {
  return (
    <>
      <PageHeader
        title="Devices"
        subtitle="SoundBoxes registered on the network. Registration issues a device ID and activation credentials."
      />

      <div className="grid grid--3">
        <StatCard label="Registered" value={String(devices.length)} hint="all merchants" />
        <StatCard label="Online" value={String(online)} tone="accent" hint="reporting in the last 15 minutes" />
        <StatCard label="Suspended / offline" value={String(devices.length - online)} tone="warn" hint="excluded from payments" />
      </div>

      <Panel title="Device registry">
        <DataTable<Device>
          rows={devices}
          columns={[
            { key: 'id', label: 'Device ID', render: (row) => <code className="mono">{row.id}</code> },
            { key: 'label', label: 'Label', render: (row) => <b>{row.label}</b> },
            {
              key: 'merchant',
              label: 'Merchant',
              render: (row) => (
                <span>
                  {row.merchant} <span className="muted">· {row.merchantId}</span>
                </span>
              ),
            },
            { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
            { key: 'lastSeen', label: 'Last seen', align: 'right', render: (row) => <span className="muted">{dateTime(row.lastSeen)}</span> },
          ]}
        />
      </Panel>
    </>
  );
}
