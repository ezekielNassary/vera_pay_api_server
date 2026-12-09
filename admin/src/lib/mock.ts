/** Demo data for the admin portal. Replace each export with API calls. */

export const kpis = {
  merchantsTotal: 148,
  merchantsActive: 132,
  merchantsPending: 9,
  devicesTotal: 312,
  devicesOnline: 287,
  gmvToday: 84_500_000,
  gmvChangePct: 6.2,
  commissionMonth: 12_400_000,
  settlementsPending: 18,
};

export const gmvSeries = [
  { label: 'Mon', value: 61_200_000 },
  { label: 'Tue', value: 68_400_000 },
  { label: 'Wed', value: 64_900_000 },
  { label: 'Thu', value: 72_100_000 },
  { label: 'Fri', value: 79_800_000 },
  { label: 'Sat', value: 91_300_000 },
  { label: 'Sun', value: 84_500_000 },
];

export type MerchantStatus = 'active' | 'pending' | 'suspended';

export type Merchant = {
  id: string;
  name: string;
  category: string;
  city: string;
  status: MerchantStatus;
  devices: number;
  joined: string;
};

export const merchants: Merchant[] = [
  { id: 'VPM000042', name: 'Kariakoo Fuel Station', category: 'Fuel', city: 'Dar es Salaam', status: 'active', devices: 3, joined: '2026-01-14' },
  { id: 'VPM000041', name: 'Mlimani Café', category: 'Food & beverage', city: 'Dar es Salaam', status: 'active', devices: 1, joined: '2026-01-12' },
  { id: 'VPM000040', name: 'Arusha Auto Parts', category: 'Retail', city: 'Arusha', status: 'pending', devices: 0, joined: '2026-01-09' },
  { id: 'VPM000039', name: 'Nyamagana Pharmacy', category: 'Health', city: 'Mwanza', status: 'active', devices: 2, joined: '2026-01-06' },
  { id: 'VPM000038', name: 'Dodoma Hardware', category: 'Retail', city: 'Dodoma', status: 'suspended', devices: 1, joined: '2025-12-28' },
  { id: 'VPM000037', name: 'Mbeya Transport Hub', category: 'Transport', city: 'Mbeya', status: 'active', devices: 2, joined: '2025-12-21' },
  { id: 'VPM000036', name: 'Tanga Fresh Market', category: 'Grocery', city: 'Tanga', status: 'pending', devices: 0, joined: '2025-12-19' },
];

export type DeviceStatus = 'online' | 'offline' | 'suspended';

export type Device = {
  id: string;
  label: string;
  merchant: string;
  merchantId: string;
  status: DeviceStatus;
  lastSeen: string;
};

export const devices: Device[] = [
  { id: 'SB-0042-01', label: 'Forecourt pump 1', merchant: 'Kariakoo Fuel Station', merchantId: 'VPM000042', status: 'online', lastSeen: '2026-12-09T08:41:00+03:00' },
  { id: 'SB-0042-02', label: 'Shop counter', merchant: 'Kariakoo Fuel Station', merchantId: 'VPM000042', status: 'online', lastSeen: '2026-12-09T08:39:00+03:00' },
  { id: 'SB-0042-03', label: 'Service bay', merchant: 'Kariakoo Fuel Station', merchantId: 'VPM000042', status: 'suspended', lastSeen: '2026-12-07T18:02:00+03:00' },
  { id: 'SB-0041-01', label: 'Till 1', merchant: 'Mlimani Café', merchantId: 'VPM000041', status: 'online', lastSeen: '2026-12-09T08:35:00+03:00' },
  { id: 'SB-0039-01', label: 'Counter A', merchant: 'Nyamagana Pharmacy', merchantId: 'VPM000039', status: 'online', lastSeen: '2026-12-09T08:20:00+03:00' },
  { id: 'SB-0039-02', label: 'Counter B', merchant: 'Nyamagana Pharmacy', merchantId: 'VPM000039', status: 'offline', lastSeen: '2026-12-08T19:44:00+03:00' },
];

export type TxnStatus = 'successful' | 'pending' | 'failed' | 'cancelled';

export type Transaction = {
  id: string;
  reference: string;
  merchant: string;
  merchantId: string;
  card: string;
  amount: number;
  status: TxnStatus;
  at: string;
};

export const transactions: Transaction[] = [
  { id: '1', reference: 'VP-8F42K9', merchant: 'Kariakoo Fuel Station', merchantId: 'VPM000042', card: '•••• 4021', amount: 40_000, status: 'successful', at: '2026-12-09T08:41:00+03:00' },
  { id: '2', reference: 'VP-8F42K8', merchant: 'Mlimani Café', merchantId: 'VPM000041', card: '•••• 8871', amount: 6_500, status: 'successful', at: '2026-12-09T08:37:00+03:00' },
  { id: '3', reference: 'VP-8F42K7', merchant: 'Kariakoo Fuel Station', merchantId: 'VPM000042', card: '•••• 4021', amount: 12_000, status: 'pending', at: '2026-12-09T08:29:00+03:00' },
  { id: '4', reference: 'VP-8F42K6', merchant: 'Nyamagana Pharmacy', merchantId: 'VPM000039', card: '•••• 1194', amount: 18_500, status: 'successful', at: '2026-12-09T08:11:00+03:00' },
  { id: '5', reference: 'VP-8F42K5', merchant: 'Mbeya Transport Hub', merchantId: 'VPM000037', card: '•••• 6620', amount: 8_500, status: 'failed', at: '2026-12-09T07:58:00+03:00' },
  { id: '6', reference: 'VP-8F42K4', merchant: 'Kariakoo Fuel Station', merchantId: 'VPM000042', card: '•••• 8871', amount: 95_000, status: 'successful', at: '2026-12-09T07:46:00+03:00' },
];

export type Settlement = {
  id: string;
  merchant: string;
  merchantId: string;
  period: string;
  gross: number;
  net: number;
  status: 'paid' | 'pending' | 'processing';
};

export const settlements: Settlement[] = [
  { id: 'STL-2026-1208-042', merchant: 'Kariakoo Fuel Station', merchantId: 'VPM000042', period: '08 Dec 2026', gross: 1_584_000, net: 1_555_440, status: 'paid' },
  { id: 'STL-2026-1208-041', merchant: 'Mlimani Café', merchantId: 'VPM000041', period: '08 Dec 2026', gross: 412_000, net: 404_604, status: 'paid' },
  { id: 'STL-2026-1208-039', merchant: 'Nyamagana Pharmacy', merchantId: 'VPM000039', period: '08 Dec 2026', gross: 268_000, net: 263_044, status: 'processing' },
  { id: 'STL-2026-1208-037', merchant: 'Mbeya Transport Hub', merchantId: 'VPM000037', period: '08 Dec 2026', gross: 731_500, net: 718_203, status: 'pending' },
];

export const attention = [
  { id: 'a1', label: '2 merchant applications awaiting approval', detail: 'Arusha Auto Parts, Tanga Fresh Market' },
  { id: 'a2', label: '1 device offline for 13 hours', detail: 'SB-0039-02 · Nyamagana Pharmacy' },
  { id: 'a3', label: 'Payout account change requested', detail: 'Dodoma Hardware · requires verification' },
];
