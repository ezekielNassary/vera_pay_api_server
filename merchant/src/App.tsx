import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import type { NavItem } from './components/AppShell';
import Protected from './auth/ProtectedRoute';
import Login from './pages/Login';
import Overview from './pages/Overview';
import Transactions from './pages/Transactions';
import Settlements from './pages/Settlements';
import Placeholder from './pages/Placeholder';

const NAV: NavItem[] = [
  { to: '/', label: 'Overview', end: true },
  { to: '/transactions', label: 'Transactions' },
  { to: '/settlements', label: 'Settlements' },
  { to: '/devices', label: 'Devices' },
  { to: '/settings', label: 'Settings' },
];

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <Protected>
            <AppShell nav={NAV} product="Merchant" />
          </Protected>
        }
      >
        <Route index element={<Overview />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="settlements" element={<Settlements />} />
        <Route
          path="devices"
          element={
            <Placeholder
              title="Devices"
              subtitle="SoundBoxes assigned to this merchant."
              items={[
                'Register a new device with its activation code',
                'Suspend, replace or permanently deactivate a SoundBox',
                'Per-device payment history and last-seen status',
              ]}
            />
          }
        />
        <Route
          path="settings"
          element={
            <Placeholder
              title="Settings"
              subtitle="Merchant profile, representatives and settlement account."
              items={[
                'Update business details and verification documents',
                'Change the payout account (requires re-verification)',
                'Invite staff and set their permissions',
              ]}
            />
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
