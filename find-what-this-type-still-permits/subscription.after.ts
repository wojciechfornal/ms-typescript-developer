interface ActiveSubscription {
    id: string;
    status: 'active';
    nextBillingDate: string;
}

interface CancelledSubscription {
    id: string;
    status: 'cancelled';
    cancelledAt: string;
}

interface PastDueSubscription {
    id: string;
    status: 'past_due';
    amountDueMinor: number;
    nextBillingDate: string;
}

interface TrialingSubscription {
    id: string;
    status: 'trialing';
    nextBillingDate: string;
    trialEndsAt: string;
}

export type Subscription = ActiveSubscription | CancelledSubscription | PastDueSubscription | TrialingSubscription;