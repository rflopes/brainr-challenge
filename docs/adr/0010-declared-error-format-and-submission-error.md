# The error format is declared with the submission and converted into a Submission Error

The two business endpoints return errors in different formats, and the docs say this will not be fixed: one returns `{ errors: [{ field, code, message }] }` on 422/409, the other returns `{ fieldErrors }` on 400 and `{ message }` on 409. The Record Form declares the format next to the submission target (`submit: { endpoint, method, errorFormat }`), and the client keeps one converter per format, in a registry, that produces a common **Submission Error**: errors per Field plus general errors.

Three rules apply in every case:
- A field error with no matching Field on screen becomes a general error, so no error is silently lost.
- A `5xx` response, a network failure or a body of another shape produces a generic general error. An unknown format is rejected with the Record Form's definition, so it never reaches submission.
- The values the user entered are never lost.

## Considered Options

- **Detecting the format from the shape of the response**: rejected, because it is fragile and implicit, and a third format could be picked up by the wrong converter.
- **Normalising errors in the backend**: rejected, because the brief describes the inconsistency as known with no fix planned.
