# Subscription business rules

1. A cancelled subscription has a `cancelledAt` date and never a `nextBillingDate`.
2. A trialing, active, or past-due subscription always has a `nextBillingDate`.
3. A past-due subscription always carries `amountDueMinor`, and no other status does.
4. A trialing subscription always has `trialEndsAt`, and no other status does.