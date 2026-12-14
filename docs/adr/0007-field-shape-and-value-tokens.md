# A Field's shape: separate `validation`, `props` and `defaultValue`, with explicit Value Tokens

A Field has `type`, `name`, `label`, `required`, `defaultValue`, `validation` and `props`, and each property has a single meaning. `validation` uses a closed vocabulary shared by all types (`min`, `max`, `minLength`, `maxLength`, `pattern`). Each rule is either a value or `{ value, message }`, so the definition can give the message the operator sees; for example, the plant capacity limit shows the same text as the server's error. It gives the user immediate feedback in the client, while the server keeps the final say. `props` is specific to each Field Type (for example `step` or `options`) and is validated by that type. Dynamic values use explicit **Value Tokens** (`{ "$token": "today" }`) instead of magic strings, so a text field can hold the value `"today"` without ambiguity.

## Considered Options

- **A single `rules` object** mixing validation, presentation and initial value: rejected, because the definition could not be validated and it would be unclear what a new type has to support.
