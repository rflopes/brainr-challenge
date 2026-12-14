# Shop Floor Entry: a server-driven UI for Record Forms

This is the solution to the frontend engineering challenge. The original brief (in Portuguese) is kept in [`ENUNCIADO.html`](ENUNCIADO.html).

## The problem

The starting point was two hand-written screens, Production Order and Quality Inspection, each with its own form, state and error handling. The product must grow to:

1. hundreds of similar screens;
2. different fields for different customers;
3. changes without a new frontend deployment;
4. new kinds of building blocks (Block Types and Field Types);
5. validation errors and conflicts returned by the backend on submission.

Copying a hand-written form for every screen and every customer would not scale. The frontend would also need a deployment for every change.

## The solution

The screens are now drawn by a small **server-driven UI (SDUI) engine**. The server describes each screen. The frontend knows how to draw a closed, extensible set of building blocks, and nothing about any specific business screen. Both original screens run on the engine and behave as before. The scope is limited to forms that create Records ([ADR-0001](docs/adr/0001-sdui-only-for-entry-forms.md)).

The terms below come from the glossary in [`CONTEXT.md`](CONTEXT.md).

- **Navigation.** `GET /api/screens` returns the ordered list of Screens. Each Screen has its own URL (`/:id`), handled by react-router ([ADR-0004](docs/adr/0004-server-driven-navigation-with-react-router.md)).
- **Page Definition.** `GET /api/screens/:id` returns everything a Screen shows, as a flat list of **Blocks** ([ADR-0002](docs/adr/0002-page-definition-flat-list-of-blocks.md)).
  - Each Block has a `type` that picks a **Block Type** from a registry: `heading`, `notice` or `form`.
  - A **Record Form** Block lists **Fields**. Each Field has a **Field Type** (`number`, `date`, `select`, `text`, `textarea`) and a shape with separate `validation`, `props` and `defaultValue`. Dynamic defaults use **Value Tokens** such as `{ "$token": "today" }` ([ADR-0007](docs/adr/0007-field-shape-and-value-tokens.md)).
- **Validation at runtime.**
  - The definition is external input and changes without a deployment, so it is validated with zod at two levels ([ADR-0008](docs/adr/0008-runtime-validation-with-zod.md)). The page level checks only the envelope. Each Block and Field Type validates its own props.
  - An unknown Block or Field Type, invalid props, a Field name that is not a plain identifier or is repeated, or a `defaultValue` the Field could not submit, show a visible error in place of that Block ("Unsupported component: chart", `Invalid Block "heading": …`, `Invalid Field "quantity": …`). The rest of the Screen keeps working.
  - Submission endpoints and Data Sources must be plain paths under `/api/` ([ADR-0011](docs/adr/0011-code-organised-by-sdui-engine-responsibility.md)).
- **Data Sources.**
  - Blocks and Fields load the data they need from server endpoints declared in the definition, such as the products of a `select`. They use TanStack Query with Suspense, and each Block has its own error boundary ([ADR-0003](docs/adr/0003-two-requests-data-sources-per-component.md)).
  - Network failures and `5xx` responses are retried twice, then show "Try again" in that Block only. A Page Definition, Navigation or Data Source of the wrong shape shows its validation message at once, without "Try again".
- **Form state.** react-hook-form holds the values. Each Field Type contributes a zod value schema, so the client checks required, length, range and pattern rules before submitting, while the server keeps the final say ([ADR-0009](docs/adr/0009-react-hook-form-with-value-schema-per-field-type.md)).
- **Submission Errors.**
  - The two business endpoints use different error formats, and the backend will not change them. Each Record Form declares its format (`error-list` or `field-map`). A converter per format turns the response into a common **Submission Error**: errors per Field, shown next to the Field, plus general errors such as a **Conflict**, shown at the top of the form ([ADR-0010](docs/adr/0010-declared-error-format-and-submission-error.md)).
  - Values are never lost.
  - Any unknown format, any `5xx` response or a network failure produces a generic message.
- **Customers.**
  - The HTTP client sends `X-Customer-Id` on every request, and the server resolves everything per **Customer**, falling back to the default. Components never know which Customer is active ([ADR-0005](docs/adr/0005-customer-resolved-from-request.md)).
  - A Customer's extra fields are **Custom Fields**. Their values are stored in the Record's `attributes` ([ADR-0006](docs/adr/0006-custom-fields-stored-as-attributes.md)).

How the code is organised is described in [ADR-0011](docs/adr/0011-code-organised-by-sdui-engine-responsibility.md):

```
src/
  app/            shell that composes the page, plus integration tests
    navigation/   Navigation query, bar and Screen routes
    customer/     Customer session and picker
  api/            HTTP client, response parsing and cache configuration
  components/     generic UI with no domain: load and error boundaries
  sdui/           Data Sources
    page/         loads a Page Definition and draws its Blocks
    blocks/       Block Type registry and one file per Block Type
    recordForm/   form state and layout of the Record Form
    fields/       Field Type registry and one file per Field Type
    submission/   submission and Submission Error converters
    tokens/       Value Tokens
  mock-server/    the simulated backend (reached only through fetch)
  utils/          helpers shared by more than one area
  test/           test setup, helpers and test-only controls of the mock server
docs/
  adr/            architecture decision records
  api.md          API contract (in Portuguese, as in the original challenge)
  deferred.md     work consciously left out, and how to evolve it
```

## Running it

Requirements: Node.js 20 or later.

```bash
npm install
npm run dev        # app at http://localhost:5173
npm test           # tests (Vitest + Testing Library)
npm run build      # type check + production build
npm run check      # lint + format check (Biome)
npm run validate   # type check + Biome + tests
```

## Trying the demo

1. Open the app. The Navigation shows **Production Order** and **Quality Inspection**, both drawn from Page Definitions.
2. Save a Production Order with a quantity over 5000: the client rejects it before submitting, with the same message as the server. Save it with a date in the past: the server refuses it, and its error appears next to the Production date Field. Save the same product and date twice: the Conflict appears at the top of the form.
3. In the header, switch **Customer** to **ACME**. The Navigation and the current Screen reload, with no frontend change:
   - **Production Order** shows a `notice` Block about plant capacity and a required **Batch number** (`text` Field, format `AB-1234`), validated in the client and the server.
   - **Quality Inspection** shows an optional **Notes** Field (`textarea`).
   - Both values are saved in the Record's `attributes`.
4. Switch back to **Default** to see the original Screens.

Each request and response is described in [`docs/api.md`](docs/api.md), under "ADICIONADO".

## How to…

### Add a Screen (backend only)

No frontend change is needed.

1. Add the Screen to the Navigation in `src/mock-server/db.ts` (`navigation`). The Navigation is per Customer and falls back to the default list as a whole: a Customer with its own list must repeat every Screen it should see.
2. Add its Page Definition in `src/mock-server/pageDefinitions.ts`, under the default Customer or under a specific Customer.
3. If it creates a new kind of Record, add its endpoint in `src/mock-server/routes.ts`, document it in `docs/api.md` and cover it in `routes.test.ts`.

To give a Customer a different version of an existing Screen, add a complete Page Definition under that Customer. Screens it does not override fall back to the default. If the version adds Custom Fields, also declare them for that Customer and kind of Record in `src/mock-server/customFields.ts`; otherwise the server ignores their values instead of storing them in `attributes`.

### Add a Block Type

1. Create `src/sdui/blocks/<name>Block.tsx`. It exports a `BlockType`: a zod `propsSchema` (with `type: z.literal('<name>')`) and the React component that receives the validated props.
2. Register it in the `blockTypes` map in `src/sdui/blocks/blockRegistry.ts`, under the same name as its `type`: `<name>: registerBlockType(<name>Block)`.

Validation, the "Unsupported component" and `Invalid Block` errors, and the per-Block Suspense and error boundary come for free. If the Block loads data, use `useDataSource(endpoint, schema)`.

### Add a Field Type

1. Create `src/sdui/fields/types/<name>Field.tsx`. It exports a `FieldType`:
   - `propsSchema` validates the type's `props`;
   - `validationRules` lists the rules it supports (`min`, `max`, `minLength`, `maxLength`, `pattern`);
   - `valueSchema(field, props)` builds the zod schema of the entered value;
   - `component` registers the input with react-hook-form and spreads the ARIA `attributes` it receives.
2. Register it in the `fieldTypes` map in `src/sdui/fields/fieldRegistry.ts`, under the name Page Definitions use as the Field's `type`: `<name>: registerFieldType(<name>Field)`.

The label, error messages and ARIA wiring come from `FieldShell`. Free-text types can reuse `stringValueSchema` from `src/sdui/fields/validation.ts`. Cover rejected props in `fieldRegistry.test.ts`, and the behaviour through the app.

### Add an error format

1. In `src/sdui/submission/errorFormats.ts`, write a reader that turns a refused response into `{ field, message }` entries. Return `null` when the body has another shape.
2. Add the format's name to `ERROR_FORMATS` and the reader to `readers`.
3. Cover it in `errorFormats.test.ts`.

Page Definitions can then declare it in `submit.errorFormat`. A field error with no matching Field, an unknown format, a `5xx` response or a non-JSON body are already handled the same way for every format.

## Dependencies added

| Dependency | Why |
|---|---|
| `zod` | Validates the Page Definition, Data Sources and form values at runtime, and infers the TypeScript types from the same schemas, so nothing is duplicated ([ADR-0008](docs/adr/0008-runtime-validation-with-zod.md)). |
| `@tanstack/react-query` | Caches the Page Definitions and Data Sources and merges identical requests. Through Suspense, it gives each Block its own loading, error and retry state ([ADR-0003](docs/adr/0003-two-requests-data-sources-per-component.md)). |
| `react-hook-form` + `@hookform/resolvers` | Form state for Fields only known at runtime: one zod value schema per Field Type, server errors set on Fields, focus on the first error ([ADR-0009](docs/adr/0009-react-hook-form-with-value-schema-per-field-type.md)). |
| `@biomejs/biome` (dev) | Lint and format in one tool, checked by `npm run check` and `npm run validate`. |
| `react-router` | Gives each server-driven Screen its own URL, with links, history and a "Screen not found" route ([ADR-0004](docs/adr/0004-server-driven-navigation-with-react-router.md)). |

## Tests

The tests use as few seams as possible, as high as possible ([ADR-0012](docs/adr/0012-integration-tests-before-migrating.md)):

- **The whole app** against the mock server: `src/app/*.test.tsx`, plus `src/sdui/recordForm/RecordForm.test.tsx` beside the code it covers. The integration tests were written against the original screens before the migration, so they are the evidence that behaviour did not change. Faulty definitions and Data Source outages are served by the mock server through the test-only controls in `src/test/mockServer.ts`, not by mocking `fetch`.
- **The HTTP contract**: `src/mock-server/routes.test.ts`.
- **In isolation**: the Submission Error converters (`errorFormats.test.ts`), and the Field Type props schemas (`fieldRegistry.test.ts`).

## Decisions and deferred work

- Glossary: [`CONTEXT.md`](CONTEXT.md)
- Architecture decision records:
  - [ADR-0001](docs/adr/0001-sdui-only-for-entry-forms.md): SDUI covers Record Forms only, keeping today's behaviour
  - [ADR-0002](docs/adr/0002-page-definition-flat-list-of-blocks.md): a Page Definition is a flat list of Blocks, ready to become a tree
  - [ADR-0003](docs/adr/0003-two-requests-data-sources-per-component.md): two requests, the Page Definition then Data Sources per component, with Suspense per Block
  - [ADR-0004](docs/adr/0004-server-driven-navigation-with-react-router.md): server-driven Navigation, with react-router
  - [ADR-0005](docs/adr/0005-customer-resolved-from-request.md): the Customer is resolved from the request, with one complete Page Definition per Customer
  - [ADR-0006](docs/adr/0006-custom-fields-stored-as-attributes.md): Custom Fields are stored in the Record's `attributes`
  - [ADR-0007](docs/adr/0007-field-shape-and-value-tokens.md): a Field's shape, with separate `validation`, `props` and `defaultValue`, and explicit Value Tokens
  - [ADR-0008](docs/adr/0008-runtime-validation-with-zod.md): the Page Definition is validated at runtime with zod, at two levels
  - [ADR-0009](docs/adr/0009-react-hook-form-with-value-schema-per-field-type.md): form state with react-hook-form, and a value schema per Field Type
  - [ADR-0010](docs/adr/0010-declared-error-format-and-submission-error.md): the error format is declared with the submission and converted into a Submission Error
  - [ADR-0011](docs/adr/0011-code-organised-by-sdui-engine-responsibility.md): code organised by SDUI engine responsibility, with endpoints restricted to `/api/`
  - [ADR-0012](docs/adr/0012-integration-tests-before-migrating.md): integration tests are written before the migration, as a safety net
- Deferred work, with the reason and how to evolve each item: [`docs/deferred.md`](docs/deferred.md)
- API contract: [`docs/api.md`](docs/api.md)
