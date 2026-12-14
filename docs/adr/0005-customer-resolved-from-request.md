# The Customer is resolved from the request, with one complete Page Definition per Customer

Different customers may need different fields (requirement 2). The server works out the **Customer** from the request's identity, and the frontend knows nothing about it: components always receive an already-resolved Page Definition. We simulate the identity with an `X-Customer-Id` header, which the HTTP client adds to every request, and a Customer picker that stands in for login in the demo. Switching Customer cancels the previous Customer's requests in flight, submissions included, and drops its cached responses, so nothing it loaded reaches the new Customer's Screens. The mock server holds one **complete** Page Definition per Screen and per Customer, with a default definition for Customers without their own variant.

## Considered Options

- **The Customer in the URL** (`/api/customers/:id/...`): rejected, because the frontend would have to know and pass the Customer everywhere.
- **One build per Customer**: rejected, because it contradicts requirement 3.
- **A base definition plus per-Customer changes**: rejected for now, because it is a small patching engine (ordering, references, conflicts). It makes no difference to the frontend, so it can change inside the backend alone.

## Consequences

Replacing the header with real authentication only touches the HTTP client and the mock server. The demo scenario is the `acme` Customer, with Custom Fields, new Field Types (`text`, `textarea`) and a new Block Type (`notice`).
