/** Demo data for the merchant dashboard. Replace each export with API calls. */

export const merchant = {
  id: 'VPM000042',
  name: 'Kariakoo Fuel Station',
  category: 'Fuel & retail',
  tin: '102-345-678',
  representative: 'A. Mwakalinga',
  settlementAccount: 'CRDB •••• 4471',
};

export const kpis = {
  salesToday: 1_284_000,
  salesChangePct: 8.4,
  transactionsToday: 132,
  averageTicket: 9_727,
  pendingSettlement: 862_400,
  availableSettlement: 1_945_300,
  commissionRatePct: 1.5,
  commissionMonth: 268_450,
};

export const salesSeries = [
  { label: 'Mon', value: 742_000 },
  { label: 'Tue', value: 918_000 },
  { label: 'Wed', value: 864_000 },
  { label: 'Thu', value: 1_052_000 },
  { label: 'Fri', value: 1_366_000 },
  { label: 'Sat', value: 1_584_000 },
  { label: 'Sun', value: 1_284_000 },
];

export type TxnStatus = 'successful' | 'pending' | 'failed' | 'cancelled';

export type Transaction = {
  id: string;
  reference: string;
  card: string;
  customer: string;
  amount: number;
  status: TxnStatus;
  device: string;
  at: string;
};

export const transactions: Transaction[] = [
  { id: '1', reference: 'VP-8F42K9', card: '•••• 4021', customer: 'Neema J.', amount: 40_000, status: 'successful', device: 'SB-0042-01', at: '2026-12-09T08:41:00+03:00' },
  { id: '2', reference: 'VP-8F42K8', card: '•••• 8871', customer: 'Hamisi K.', amount: 65_000, status: 'successful', device: 'SB-0042-01', at: '2026-12-09T08:37:00+03:00' },
  { id: '3', reference: 'VP-8F42K7', card: '•••• 4021', customer: 'Neema J.', amount: 12_000, status: 'pending', device: 'SB-0042-02', at: '2026-12-09T08:29:00+03:00' },
  { id: '4', reference: 'VP-8F42K6', card: '•••• 1194', customer: 'Asha M.', amount: 150_000, status: 'successful', device: 'SB-0042-02', at: '2026-12-09T08:11:00+03:00' },
  { id: '5', reference: 'VP-8F42K5', card: '•••• 6620', customer: 'Baraka S.', amount: 8_500, status: 'failed', device: 'SB-0042-01', at: '2026-12-09T07:58:00+03:00' },
  { id: '6', reference: 'VP-8F42K4', card: '•••• 8871', customer: 'Hamisi K.', amount: 95_000, status: 'successful', device: 'SB-0042-01', at: '2026-12-09T07:46:00+03:00' },
  { id: '7', reference: 'VP-8F42K3', card: '•••• 3312', customer: 'Zawadi L.', amount: 30_000, status: 'cancelled', device: 'SB-0042-02', at: '2026-12-09T07:31:00+03:00' },
  { id: '8', reference: 'VP-8F42K2', card: '•••• 4021', customer: 'Neema J.', amount: 22_500, status: 'successful', device: 'SB-0042-01', at: '2026-12-09T07:12:00+03:00' },
];

export type Settlement = {
  id: string;
  period: string;
  gross: number;
  commission: number;
  fees: number;
  net: number;
  status: 'paid' | 'pending' | 'processing';
  paidAt?: string;
};

export const settlements: Settlement[] = [
  { id: 'STL-2026-1208', period: '08 Dec 2026', gross: 1_584_000, commission: 23_760, fees: 4_800, net: 1_555_440, status: 'paid', paidAt: '2026-12-09T06:10:00+03:00' },
  { id: 'STL-2026-1207', period: '07 Dec 2026', gross: 1_366_000, commission: 20_490, fees: 4_800, net: 1_340_710, status: 'paid', paidAt: '2026-12-08T06:05:00+03:00' },
  { id: 'STL-2026-1206', period: '06 Dec 2026', gross: 1_052_000, commission: 15_780, fees: 4_800, net: 1_031_420, status: 'processing' },
  { id: 'STL-2026-1205', period: '05 Dec 2026', gross: 864_000, commission: 12_960, fees: 4_800, net: 846_240, status: 'pending' },
];

export const devices = [
  { id: 'SB-0042-01', label: 'Forecourt pump 1', status: 'online', lastSeen: '2026-12-09T08:41:00+03:00' },
  { id: 'SB-0042-02', label: 'Shop counter', status: 'online', lastSeen: '2026-12-09T08:39:00+03:00' },
  { id: 'SB-0042-03', label: 'Service bay', status: 'suspended', lastSeen: '2026-12-07T18:02:00+03:00' },
];
