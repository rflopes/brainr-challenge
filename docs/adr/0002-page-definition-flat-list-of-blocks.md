# A Page Definition is a flat list of Blocks, ready to become a tree

So that pages are fully configurable in the backend, the server describes **everything** a Screen shows, not just a form. A Page Definition is an ordered list of Blocks (`heading`, `notice`, `form`…), each shaped `{ type, ...props }`; the Record Form is just one Block Type. For now **no Block contains other Blocks**; only the `form` has content of its own, its Fields.

## Considered Options

- **A list of Fields per form only**: rejected, because the server would not control the rest of the page (headings, notices).
- **A list of Fields grouped in Sections**: superseded by this decision; grouping becomes the job of future layout Blocks.
- **A component tree now** (`children` on any Block): rejected for now. It makes definitions harder to validate and to write, and invites "programming in JSON", with no current use case.

## Consequences

The format and the renderer are ready for a tree: adding an optional `children` to a Block does not break existing definitions, and the renderer draws a Block from its type and can be called recursively.
