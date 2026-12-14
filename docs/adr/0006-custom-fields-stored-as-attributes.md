# Custom Fields are stored in the Record's `attributes`

A Customer may have Fields that are not among a Record's standard fields, such as `acme`'s `batchNumber`. The create endpoints keep the values of these **Custom Fields** in an `attributes` object on the Record, instead of silently dropping them, which is what happens to unknown fields today.

## Considered Options

- **Per-Customer variation only hides or shows existing fields**: rejected, because it does not meet "different customers may need different fields".
- **A dedicated column per Custom Field**: rejected, because the backend model would have to change every time a Customer wants a new field, which works against requirement 3.

## Consequences

The contract of `POST /api/production-orders` and `POST /api/quality-inspections` now accepts and returns `attributes`, documented in `docs/api.md`. Validating each Customer's Custom Fields becomes the backend's responsibility.
