export interface Subscription {
  id: string;
  status: 'trialing' | 'active' | 'past_due' | 'cancelled';
  trialEndsAt?: string;
  nextBillingDate?: string;
  amountDueMinor?: number;
  cancelledAt?: string;
}
