import { type Subscription } from "./subscription.reference.js";

// Rule 1: a cancelled subscription with a next billing date
export const v1: Subscription = {
  id: 'sub_901',
  status: 'cancelled',
  cancelledAt: '2026-09-30',
  nextBillingDate: '2026-10-30'
};

// Rule 2: an active subscription with no next billing date
export const v2: Subscription = { id: 'sub_902', status: 'active' };

// Rule 3: a past-due subscription with no amount due
export const v3: Subscription = {
  id: 'sub_903',
  status: 'past_due',
  nextBillingDate: '2026-10-12'
};

// Rule 4: an active subscription with a trial end date
export const v4: Subscription = {
  id: 'sub_904',
  status: 'active',
  nextBillingDate: '2026-11-01',
  trialEndsAt: '2026-10-20'
};