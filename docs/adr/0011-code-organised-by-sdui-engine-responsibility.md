# Code organised by SDUI engine responsibility, with endpoints restricted to `/api/`

Business screens no longer exist in the frontend, so `src/features/` goes away. Code is organised by responsibility instead: `app/` (shell, router, Navigation, Customer picker), `api/` (HTTP client and queries), `sdui/page`, `sdui/blocks`, `sdui/fields`, `sdui/submission` and `sdui/tokens`, plus `components/` for UI pieces and `utils/` for functions shared by more than one of these areas. Each Block Type and each Field Type lives in a single file, with its schema and component together; helpers shared by several Field Types (such as the value schema for free text) sit beside them in `sdui/fields`. The frontend still talks to the `mock-server` only through `fetch`.

Because submission endpoints and Data Sources come from the server, the schemas only accept relative paths starting with `/api/`. Absolute URLs and other domains are rejected, so a compromised definition cannot send data elsewhere.
