# Two requests: the Page Definition, then Data Sources loaded per component, with Suspense per Block

Following the model the company already uses, a Screen is built from two kinds of request. The first returns the **Page Definition**, which says which components to draw and from which **Data Source** each one loads its data; the following ones return that data. Each component loads its own Data Sources with TanStack Query's `useSuspenseQuery`, which caches responses and merges identical requests. Each Block sits inside its own `<Suspense>` and its own error boundary, with a retry option. The Record Form therefore appears only when all its Fields have the data they need, and one Block failing does not affect the others.

## Considered Options

- **The server inlines options into the Page Definition**: rejected, to follow the company's model of separating the contract from the data.
- **The page collects and loads every Data Source before drawing**: rejected, because the page would have to know each type's props to find their Data Sources, coupling the two tightly.
- **A single boundary for the whole page**: rejected, because one broken Block would take the whole page down.

## Consequences

Adds TanStack Query as a dependency. Unknown Block Types and Field Types show a visible error in place of the Block ("Unsupported component: X") instead of silently leaving it out. Only network failures and `5xx` responses are retried; a response of the wrong shape is shown at once, without "Try again", because loading it again would not help.
