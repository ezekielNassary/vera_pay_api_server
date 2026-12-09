import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import type { NavItem } from './components/AppShell';
import Protected from './auth/ProtectedRoute';
import Login from './pages/Login';
import Overview from './pages/Overview';
import Merchants from './pages/Merchants';
import Devices from './pages/Devices';
import Transactions from './pages/Transactions';
import Settlements from './pages/Settlements';
import Placeholder from './pages/Placeholder';

const NAV: NavItem[] = [
  { to: '/', label: 'Overview', end: true },
  { to: '/merchants', label: 'Merchants' },
  { to: '/devices', label: 'Devices' },
  { to: '/transactions', label: 'Transactions' },
  { to: '/settlements', label: 'Settlements' },
  { to: '/commissions', label: 'Commissions' },
  { to: '/settings', label: 'Settings' },
];

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <Protected>
            <AppShell nav={NAV} product="Admin" />
          </Protected>
        }
      >
        <Route index element={<Overview />} />
        <Route path="merchants" element={<Merchants />} />
        <Route path="devices" element={<Devices />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="settlements" element={<Settlements />} />
        <Route
          path="commissions"
          element={
            <Placeholder
              title="Commissions"
              subtitle="Platform charges per merchant, device and payment type."
              items={[
                'Set commission per merchant category or per contract',
                'Fee rules for recharges, refunds and replacements',
                'Change history with the admin who approved it',
              ]}
            />
          }
        />
        <Route
          path="settings"
          element={
            <Placeholder
              title="Settings"
              subtitle="Platform users, roles and operational switches."
              items={[
                'Admin accounts and permissions',
                'Selcom integration credentials and webhook status',
                'Audit log of every money-moving action',
              ]}
            />
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
