[back](../README.md)
# Core Programming & Design

## Module 1: Type-Safe Modules: Reach Genuine Type Coverage

### Hands-on Activity: Take a Payments Module to Zero Suppressions

The goal of this challenge was to refactor raw JS to a an annotated TS so that `npm run check` does not report any errors. We are starting with 35+ compiler errors.

`npm run check`
`npm run coverage`
`npm run verify`

##### Success checklist

- [x] Compiles with zero errors under the supplied tsconfig.json
- [x] Contains no suppression directives, any types, non-null assertions, or unchecked shape assertions (as const is allowed)
- [x] Gives settlementSummary's accumulator a real type, not any
- [x] Handles a missing fee rule explicitly in feeFor
- [x] Reports 100 percent strict type coverage
- [x] Passes all four checks in npm run verify