import type { Subscription } from './subscription.after.js';

export const ok: Subscription[] = [
  { id: 'sub_101', status: 'active', nextBillingDate: '2026-11-01' },
  { id: 'sub_102', status: 'past_due', nextBillingDate: '2026-10-15', amountDueMinor: 4900 },
  { id: 'sub_103', status: 'cancelled', cancelledAt: '2026-09-28' },
];