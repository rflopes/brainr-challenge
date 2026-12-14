# Server-driven Navigation, with react-router

So that adding a Screen does not need a frontend deployment (requirement 3), the Navigation also comes from the server: `GET /api/screens` returns the current Customer's Screens and `GET /api/screens/:id` returns a Page Definition. Each Screen has its own URL (`/screens/:screenId`), so refreshing and sharing links work. Routing uses `react-router` in declarative mode. The root redirects to the first Screen, and an unknown id shows "Screen not found".

## Considered Options

- **Navigation hard-coded in the client**: rejected, because it would meet requirement 3 only halfway (changing a Screen without a deployment, but not adding one).
- **Hand-written routing** (`history.pushState`): rejected, because it would be our own code to maintain for cases the framework's convention already handles.
- **TanStack Router**: rejected, because statically typed routes bring nothing when the routes are dynamic and come from the server.
