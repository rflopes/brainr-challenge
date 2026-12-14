# Integration tests are written before the migration, as a safety net

The migration keeps both Screens' behaviour, so the first step is integration tests that render the `App` (with `MemoryRouter`) against the real mock server, through `fetch`, and that pass **against today's code**. Only then do we migrate and delete the old components.

Tests use as few seams as possible, all as high as possible:
- **The whole application:** the `App` against the mock server. This is the main seam and covers almost all behaviour.
- **The HTTP contract:** `fetch` straight to `/api/...`, as `routes.test.ts` already does, extended to the new endpoints.
- **Submission Error converters only**, tested in isolation, because their combinations (format, status, field error with no matching Field, non-JSON body) would be slow and hard to read through the UI.
- **Field Type props schemas**, through `prepareField`, for the combinations they accept and reject, which would be slow and hard to read through the UI.

How the application shows invalid definitions and failing Data Sources is tested through the application too. Test-only controls in `src/test/mockServer.ts` change the mock server's state directly: they serve an extra Screen with a faulty Page Definition, or make a path answer 503 to simulate an outage. The application still reaches the mock server only through `fetch`; tests never mock `fetch` for these cases.

Value Tokens and each Field Type's `valueSchema` have no separate tests: they are covered through the application.

## Consequences

The current `ProductionOrderForm.test.tsx` imports a component that will disappear; it is replaced by the integration test for the matching Screen.
