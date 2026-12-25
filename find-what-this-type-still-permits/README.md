[back](../README.md)
# Core Programming & Design

## Module 1: Type-Safe Modules: Reach Genuine Type Coverage

### Hands-on Activity: Find What This Type Still Permits

We're starting with a type that looks well designed but permits invalid states. Ourt task is to restructure the type so that invalid states are no longer allowed.

To check if type is actually enforcing rules run `pnpm check`.
To check type coverage run `pnpm coverage`;

##### Success checklist

- [x] Has four literals in violations.ts that compiled against the original type
- [x] Has a restructured Subscription that makes all four fail to compile
- [x] Still compiles all three records in legitimate.ts

##### Differences from the reference implementation

Both [subscription.after.ts](subscription.after.ts) and [subscription.reference.ts](subscription.reference.ts) model `Subscription` as a discriminated union keyed on `status`, with a few differences:

- **Forbidden properties (`?: never`)**: The reference explicitly bans cross-status fields on each variant (e.g. `nextBillingDate?: never` on `CancelledSubscription`), whereas `subscription.after.ts` simply omits them. Explicit `?: never` prevents invalid fields from slipping through via structural typing or object spreads, not just fresh object literals.
- **Shared base interface**: The reference extracts `id: string` into a `SubscriptionBase` interface extended by each variant, while `subscription.after.ts` declares `id: string` directly on each interface.
- **Exported variant types**: The reference exports each individual variant interface alongside `Subscription`; `subscription.after.ts` keeps the variants internal and only exports the union type.
- **Violation examples ([violations.ts](violations.ts) vs [violations.reference.ts](violations.reference.ts))**: Both include four invalid examples covering Rules 1–4, though the reference exports them and tests slightly different angles—for instance, isolating the forbidden `nextBillingDate` on an otherwise valid cancelled record (Rule 1) and checking that an `active` record cannot carry `trialEndsAt` rather than that a `trialing` one is missing it (Rule 4).
