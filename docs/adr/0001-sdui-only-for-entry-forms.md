# SDUI covers Record Forms only, keeping today's behaviour

Both existing screens are forms that create a single Record per submission, and the "hundreds of similar interfaces" follow the same pattern. The server-driven UI engine therefore supports **Record Forms** only (creating one Record), and the migration **keeps today's behaviour exactly**: after a successful submission it shows "Saved" and keeps the entered values. The goal is to change the architecture, not the user experience.

## Considered Options

- **Create and edit** (load a Record, `PUT`/`PATCH`, version conflicts): rejected, because no current screen edits and none of the five requirements asks for it.
- **Generic screens** (lists, detail views, dashboards): rejected as outside what the product describes.

## Consequences

Editing, listing and server-declared post-submission behaviour are recorded in `docs/deferred.md`. The Page Definition format does not prevent adding them later.
