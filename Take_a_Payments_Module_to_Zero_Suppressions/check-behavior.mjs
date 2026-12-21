// npm run verify: runs payments.ts against the fixtures and checks four required behaviors.
//  1. a valid gateway response is parsed and renamed
//  2. a malformed gateway response is rejected
//  3. only captured payments are totaled by currency
//  4. a payment with no fee rule fails with an error that names its method and currency
// Node.js 24 runs payments.ts directly (it removes the type annotations).
import { existsSync, readFileSync } from 'node:fs';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8'));
const results = [];
const record = (name, pass, detail) => results.push({ name, pass, detail });
const describeError = (e) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e));

console.log('npm run verify: four behavior checks of payments.ts against the fixtures\n');
if (!existsSync(new URL('./payments.ts', import.meta.url))) {
  console.log('  payments.ts not found: rename payments.js to payments.ts first (Step 1).');
  console.log('\n0 of 4 checks passed.');
  process.exit(1);
}
let mod;
try {
  mod = await import('./payments.ts');
} catch (e) {
  console.log(`  payments.ts could not be loaded: ${describeError(e)}`);
  console.log('\n0 of 4 checks passed.');
  process.exit(1);
}

// 1. valid gateway response
{
  const name = '1. A valid gateway response is parsed and renamed';
  try {
    const r = mod.parseGatewayResponse(fixture('gateway-response.json'));
    const ok = r.paymentId === 'pay_8F21KQ' && r.approved === true && r.declineCode === undefined;
    record(name, ok, ok ? '{ paymentId: "pay_8F21KQ", approved: true }'
      : `returned ${JSON.stringify(r)}; expected paymentId "pay_8F21KQ" and approved true`);
  } catch (e) {
    record(name, false, `threw ${describeError(e)}`);
  }
}

// 2. malformed gateway response
{
  const name = '2. A malformed gateway response is rejected';
  try {
    const r = mod.parseGatewayResponse(fixture('gateway-response-malformed.json'));
    record(name, false, `accepted it and returned ${JSON.stringify(r)} (payment_id is a number, approved is text)`);
  } catch (e) {
    record(name, true, `rejected: ${describeError(e)}`);
  }
}

// 3. only captured payments, totaled by currency
{
  const name = '3. Only captured payments are totaled by currency';
  const expected = {
    USD: { gross: 16900, fees: 550, count: 2 },
    EUR: { gross: 25000, fees: 150, count: 1 },
    GBP: { gross: 7500, fees: 208, count: 1 },
  };
  try {
    const summary = mod.settlementSummary(fixture('payments.json'));
    const wrong = [];
    for (const [currency, want] of Object.entries(expected)) {
      const got = summary?.[currency];
      if (!got || got.gross !== want.gross || got.fees !== want.fees || got.count !== want.count) {
        wrong.push(`${currency}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`);
      }
    }
    const extra = Object.keys(summary ?? {}).filter((k) => !(k in expected));
    if (extra.length) wrong.push(`unexpected currencies: ${extra.join(', ')}`);
    record(name, wrong.length === 0, wrong.length === 0
      ? 'USD 16,900 gross and 550 in fees; EUR 25,000 and 150; GBP 7,500 and 208'
      : wrong.join('; '));
  } catch (e) {
    record(name, false, `threw ${describeError(e)}`);
  }
}

// 4. missing fee rule
{
  const name = '4. A payment with no fee rule fails with an error that names its method and currency';
  try {
    const fee = mod.feeFor(fixture('payment-missing-fee-rule.json'));
    record(name, false, `returned ${fee} for wallet in EUR instead of failing`);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    const ok = message.includes('wallet') && message.includes('EUR');
    record(name, ok, ok ? `throws: ${message}` : `threw ${describeError(e)}, which doesn't name wallet and EUR`);
  }
}

for (const r of results) {
  console.log(`  ${r.pass ? 'PASS' : 'FAIL'}  ${r.name}`);
  console.log(`        ${r.detail}`);
}
const passed = results.filter((r) => r.pass).length;
console.log(`\n${passed} of 4 checks passed.`);
if (passed !== 4) process.exitCode = 1;