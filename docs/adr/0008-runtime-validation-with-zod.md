# The Page Definition is validated at runtime with zod, at two levels

The Page Definition is external input and changes without a deployment, so a mistake in it must show up immediately and visibly. We validate it with `zod` at two levels. At the page level only the envelope is checked (`blocks` is a list), and each Block is then checked to be a `{ type: string }`, so one bad Block does not reject the whole page. At the Block and Field level, each type in the registry brings its own props schema, and an invalid Block or Field shows the same visible error as an unknown type. The TypeScript types of the props are inferred from the schemas with `z.infer`, so nothing is duplicated.

## Considered Options

- **TypeScript types only, trusting the server**: rejected, because a wrong definition would only be found when a user ran into it.
- **Validating the whole page at once**: rejected, because one invalid Block would make a whole Screen unusable.
