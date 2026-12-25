interface SubscriptionBase { id: string }

export interface TrialingSubscription extends SubscriptionBase {
  status: 'trialing';
  amountDueMinor?: never;
  cancelledAt?: never;
  trialEndsAt: string;
  nextBillingDate: string;
}

export interface ActiveSubscription extends SubscriptionBase {
  status: 'active';
  trialEndsAt?: never;
  amountDueMinor?: never;
  cancelledAt?: never;
  nextBillingDate: string;
}

export interface PastDueSubscription extends SubscriptionBase {
  status: 'past_due';
  trialEndsAt?: never;
  cancelledAt?: never;
  nextBillingDate: string;
  amountDueMinor: number;
}

export interface CancelledSubscription extends SubscriptionBase {
  status: 'cancelled';
  nextBillingDate?: never;
  trialEndsAt?: never;
  amountDueMinor?: never;
  cancelledAt: string;
}

export type Subscription =
  | TrialingSubscription
  | ActiveSubscription
  | PastDueSubscription
  | CancelledSubscription;