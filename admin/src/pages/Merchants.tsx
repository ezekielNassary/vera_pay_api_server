import { useMemo, useState } from 'react';
import DataTable, { StatusBadge } from '../components/DataTable';
import { PageHeader, Panel } from '../components/Ui';
import { merchants } from '../lib/mock';
import type { Merchant } from '../lib/mock';

const FILTERS = ['all', 'active', 'pending', 'suspended'] as const;
type Filter = (typeof FILTERS)[number];

export default function Merchants() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<Filter>('all');

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return merchants.filter((merchant) => {
      const matchesStatus = status === 'all' || merchant.status === status;
      const matchesQuery =
        needle.length === 0 ||
        [merchant.id, merchant.name, merchant.city, merchant.category].some((value) =>
          value.toLowerCase().includes(needle),
        );
      return matchesStatus && matchesQuery;
    });
  }, [query, status]);

  return (
    <>
      <PageHeader
        title="Merchants"
        subtitle={`${merchants.length} registered businesses · approval issues the VPM merchant ID`}
      />

      <Panel
        title="Registered businesses"
        action={
          <div className="filters">
            <input
              className="input"
              type="search"
              placeholder="Search name, ID, city…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search merchants"
            />
            <select
              className="input"
              value={status}
              onChange={(event) => setStatus(event.target.value as Filter)}
              aria-label="Filter by status"
            >
              {FILTERS.map((value) => (
                <option key={value} value={value}>
                  {value === 'all' ? 'All statuses' : value}
                </option>
              ))}
            </select>
          </div>
        }
      >
        <DataTable<Merchant>
          rows={rows}
          empty="No merchants match this filter."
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
