# Deferred work

Things we consciously decided **not** to do now, with the reason and the path forward. Terms follow the glossary in [`CONTEXT.md`](../CONTEXT.md); decisions are in [`docs/adr/`](adr/).

## SDUI engine scope

| Topic | Why it was left out | How to evolve |
|---|---|---|
| **Editing, listing and viewing Records** | No current screen does it and the requirements don't ask for it ([ADR-0001](adr/0001-sdui-only-for-entry-forms.md)). | A `mode` on the Record Form (`create`/`edit`) with a Data Source to load the Record, `PUT`/`PATCH` and version-conflict handling. Lists as new Block Types. |
| **Blocks as a tree (`children`)** | No layout use cases, and visual design is not assessed ([ADR-0002](adr/0002-page-definition-flat-list-of-blocks.md)). | Add an optional `children` to layout Block Types (`section`, `columns`, `card`). The renderer already draws a Block from its type and can call itself recursively. |
| **Grouping Fields inside a Record Form** | Superseded by future layout Blocks. | With a tree, a Record Form can contain layout Blocks that contain Fields. |
| **Server-declared post-submission behaviour** | The migration keeps today's behaviour: it shows "Saved" and keeps the values. | `onSuccess: { message, reset, navigateTo }` on the Record Form. |
| **Conditional logic between Fields** | Visibility or requiredness that depends on other values needs an expression language in the definition. | A closed vocabulary of conditions (`visibleWhen: { field, equals }`), validated with zod. Avoid free-form expressions. |
| **Initial values from Data Sources** | Forms only create Records, and defaults come from Value Tokens. | A `defaultValue` that references a Data Source, or a new Value Token. |

## Customers and Page Definitions

| Topic | Why it was left out | How to evolve |
|---|---|---|
| **Real authentication** | Out of scope. The Customer is simulated with `X-Customer-Id` and a picker ([ADR-0005](adr/0005-customer-resolved-from-request.md)). | The server resolves the Customer from the token or session. The HTTP client, the Customer session and picker in the app shell, and the mock server change; Screens do not. |
| **Customer list from the server** | The demo's Customers are listed in the client (`app/customer/customerSession.ts`), so a new Customer needs a frontend deployment. | With real authentication there is no list: the session decides the Customer. |
| **Base definition plus per-Customer changes** | It is a small patching engine, and it makes no difference to the frontend. | Change it in the backend only, with no impact on the client. |
| **A Customer-only Screen in the demo** | It would need a new business endpoint without strengthening the argument. The Navigation is already per Customer. | Add a Screen and an endpoint to the mock server. |
| **Page Definition versioning and client/server compatibility** | The server may send a Block Type that the frontend in production does not know yet. Today that shows a visible error ([ADR-0003](adr/0003-two-requests-data-sources-per-component.md)). | The client announces the types it supports (header or version), and the server sends a fallback or hides the Block. |
| **Persistent or offline caching of Page Definitions** | The shop floor may have unreliable network, but this needs a strategy for invalidating old definitions. | Persist the TanStack Query cache, with rules for when a definition stops being valid. |
| **Visual editor for Page Definitions** | Outside the scope of the operator-facing frontend. | An internal tool that produces definitions validated with the same zod schemas. |
| **Per-user permissions** | Only per-Customer variation exists. | The server filters the Navigation and the Blocks by each user's role. |
| **Translated labels** | The product is in English and there is no requirement. | The server resolves labels from the request's language (`Accept-Language`). |

## Fields and Data Sources

| Topic | Why it was left out | How to evolve |
|---|---|---|
| **Large lists in `select`** | Current Data Sources are small. | A new Field Type, `lookup`, with server-side search, instead of making `select` more complex. |
| **Unifying the error format in the backend** | The brief says the inconsistency is known and no fix is planned ([ADR-0010](adr/0010-declared-error-format-and-submission-error.md)). | When the backend unifies it, remove one converter. |

## Quality

| Topic | Why it was left out | How to evolve |
|---|---|---|
| **In-depth accessibility review** | Visual design is not assessed. The basics are covered: associated labels, errors linked to their fields and focus on the first error. | An axe audit and keyboard tests. |
| **End-to-end tests in a real browser** | Integration tests with Testing Library and the mock server cover the behaviour. | Playwright against `npm run dev`. |
