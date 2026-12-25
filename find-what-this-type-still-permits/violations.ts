import type { Subscription } from './subscription.after.js';

// Rule 1
// A cancelled subscription has a `cancelledAt` date and never a `nextBillingDate`.
const cancelledSub: Subscription = {
    id: 'ABC123',
    status: 'cancelled',
    nextBillingDate: '2027-01-01'
}

// Rule 2
// A trialing, active, or past-due subscription always has a `nextBillingDate`.
const trialingSub: Subscription = {
    id: 'ABC123',
    status: 'trialing',
    trialEndsAt: '2026-10-15'
}

// Rule 3
// A past-due subscription always carries `amountDueMinor`, and no other status does.
const pastDue: Subscription = {
    id: 'ABC123',
    status: 'past_due',
    nextBillingDate: '2026-10-15'
}

// Rule 4
// A trialing subscription always has `trialEndsAt`, and no other status does.
const trialingSub2: Subscription = {
    id: 'ABC123',
    status: 'trialing',
    nextBillingDate: '2026-10-15'
}
