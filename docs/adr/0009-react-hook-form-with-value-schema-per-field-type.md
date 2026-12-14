# Form state with react-hook-form, and a value schema per Field Type

The Record Form uses `react-hook-form`. Client-side validation runs against a zod schema built from the Page Definition (through `zodResolver`): each Field Type in the registry knows how to turn a Field into a value schema. For example, a `number` with `{ min: 1, max: 5000 }` becomes `z.number().int().min(1).max(5000)`. A new Field Type is self-contained: `{ propsSchema, validationRules, valueSchema(field, props), component }`. The value schema also checks the Field's `defaultValue` when the definition is prepared, so a default the Field could never submit is an invalid definition. Submission Errors are applied with `setError(name)` for field errors and `setError('root.general…')` for general ones; Field names are therefore plain identifiers other than `root`, unique within a Record Form. The form uses `noValidate`, so these messages are shown instead of the browser's.

## Considered Options

- **TanStack Form**: rejected, because it is less widely used and its API is still changing.
- **Hand-written state with `useReducer`**: rejected, because it would mean reimplementing `setError`, touched state and focusing the first error, and doing it worse.
