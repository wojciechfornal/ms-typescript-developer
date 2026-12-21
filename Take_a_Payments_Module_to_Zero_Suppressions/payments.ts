// payments.js: Contoso payments module (untyped)
// Fee rules keyed by "method:currency". Amounts are in minor units (cents, pence).
const FEE_SCHEDULE = {
  'card:USD': { percent: 2.9, fixedMinor: 30 },
  'card:EUR': { percent: 2.5, fixedMinor: 25 },
  'card:GBP': { percent: 2.5, fixedMinor: 20 },
  'bank_transfer:USD': { percent: 0.8, fixedMinor: 0 },
  'bank_transfer:EUR': { percent: 0.5, fixedMinor: 25 },
  'bank_transfer:GBP': { percent: 0.6, fixedMinor: 0 },
  'wallet:USD': { percent: 3.4, fixedMinor: 0 },
};

// Supported currencies, in report order.
const CURRENCIES = ['USD', 'EUR', 'GBP'] as const;

type Currency = typeof CURRENCIES[number];

type PaymentMethod = 'card' | 'bank_transfer' | 'wallet';

type PaymentMetadata = {
  channel: string;
}

type Payment = {
  id: string;
  method: PaymentMethod;
  currency: Currency;
  amountMinor: number;
  status: string;
  metadata: PaymentMetadata;
}

type FeeScheduleKey = keyof typeof FEE_SCHEDULE;

function isValidFeeScheduleKey(ruleKey: string): ruleKey is FeeScheduleKey {
  return Object.hasOwn(FEE_SCHEDULE, ruleKey);
}

// HARD SPOT: dynamic key lookup
export function feeFor(payment: Payment) {
  const ruleKey = `${payment.method}:${payment.currency}`;
  const rule = isValidFeeScheduleKey(ruleKey) ? FEE_SCHEDULE[ruleKey] : null;
  if (!rule) {
    throw new Error(`The ${payment.method} rule not found for ${payment.currency} currency.`)
  }
  return Math.round((payment.amountMinor * rule.percent) / 100) + rule.fixedMinor;
}

type CurrencySettlementSummary = {
  gross: number;
  fees: number;
  count: number;
}

type SettlementSummary = {
  [K in Currency]?: CurrencySettlementSummary;
};

// HARD SPOT: callback-heavy transform
export function settlementSummary(payments: Payment[]): SettlementSummary {
  return payments
    .filter((p) => p.status === 'captured')
    .reduce<SettlementSummary>((acc, p) => {
      const current = acc[p.currency] || { gross: 0, fees: 0, count: 0 };
      acc[p.currency] = { gross: current.gross + p.amountMinor, fees: current.fees + feeFor(p), count: current.count + 1 };
      return acc;
    }, {});
}

// Sales channel recorded by the storefront, for example "web" or "app".
export function channelOf(payment: Payment) {
  return payment.metadata.channel || 'unknown';
}

// Returns a copy of the payment with a support note attached.
export function withNote(payment: Payment, note: string) {
  return { ...payment, note };
}

type ParseGatewayResponse = {
  paymentId: string;
  approved: boolean;
  declineCode: string | undefined;
}

// Converts the gateway's snake_case authorization response into our result shape.
export function parseGatewayResponse(raw: unknown): ParseGatewayResponse {

  if (!(typeof raw === 'object' && raw !== null)) {
    throw new Error('Wrong gateway response');
  }

  if (!('payment_id' in raw) || !(typeof raw.payment_id === 'string')) {
    throw new Error("Missing 'payment_id' field or wrong 'payment_id' field type.");
  }

  if (!('approved' in raw) || !(typeof raw.approved === 'boolean')) {
    throw new Error("Missing 'approved' field or wrong 'approved' field type.");
  }

  let declineCode: string | undefined;

  if (('decline_code' in raw) && (typeof raw.decline_code === 'string')) {
    declineCode = raw.decline_code;
  }

  return {
    paymentId: raw.payment_id,
    approved: raw.approved,
    declineCode,
  };

}

// Base class for payment processors.
export class PaymentProcessor {
  name: string;
  constructor(name: string) {
    this.name = name;
  }

  describe() {
    return `Processor: ${this.name}`;
  }
}

export class CardProcessor extends PaymentProcessor {
  constructor() {
    super('card');
  }

  override describe() {
    return `Card processor (${this.name})`;
  }
}

export class BankTransferProcessor extends PaymentProcessor {
  constructor() {
    super('bank_transfer');
  }

  override describe() {
    return `Bank transfer processor (${this.name})`;
  }
}

// Formats an amount in minor units, for example 12345 USD -> "123.45 USD".
export function formatAmount(amountMinor: number, currency: Currency) {
  return `${(amountMinor / 100).toFixed(2)} ${currency}`;
}

// Only captured payments can be refunded.
export function isRefundable(payment: Payment) {
  return payment.status === 'captured';
}

// Groups payment ids by payment method.
export function groupByMethod(payments: Payment[]) {
  const groups: Map<PaymentMethod, string[]> = new Map();
  payments.forEach((payment) => {
    const ids = groups.get(payment.method) || [];
    ids.push(payment.id);
    groups.set(payment.method, ids);
  });
  return groups;
}

// Total amount that could still be refunded, in minor units.
export function refundableTotal(payments: Payment[]) {
  return payments
    .filter((p) => isRefundable(p))
    .reduce((total, p) => total + p.amountMinor, 0);
}

// The captured payment with the largest amount, if there is one.
export function largestCaptured(payments: Payment[]) {
  let largest: Payment | undefined;
  for (const payment of payments) {
    if (payment.status !== 'captured') continue;
    if (largest === undefined || payment.amountMinor > largest.amountMinor) {
      largest = payment;
    }
  }
  return largest;
}

// One line of the daily report, for example "USD: 3 payments, 123.45 USD gross".
export function reportLine(currency: Currency, totals: CurrencySettlementSummary) {
  return `${currency}: ${totals.count} payments, ${formatAmount(totals.gross, currency)} gross`;
}

// Daily settlement report, one line per currency with captured payments.
export function dailyReport(payments: Payment[]) {
  const summary = settlementSummary(payments);
  const lines: string[] = [];
  for (const currency of CURRENCIES) {
    const totals = summary[currency];
    if (totals) {
      lines.push(reportLine(currency, totals));
    }
  }
  return lines.join('\n');
}

// Status of a settlement batch: "failed" if any payment failed, "settled" if all were captured.
export function batchStatus(payments: Payment[]) {
  if (payments.some((p) => p.status === 'failed')) return 'failed';
  if (payments.every((p) => p.status === 'captured')) return 'settled';
  return 'partial';
}