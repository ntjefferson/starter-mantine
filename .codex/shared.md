# Shared package (packages/shared) quick reference

- Purpose: single source of truth for constants and zod schemas used by server + Next (+ Expo). Imported as `@/shared/...`.
- Current starter contents: `constants/index.ts` (`APP_NAME`), `types/db/user.ts` (zod + type). Minimal now; expand following ama patterns.
- Patterns to follow (see `../../ama/packages/shared`):
  - `types/db/*`: zod schemas for each table, matching DB columns and casing (camelCase). Export inferred `*TableType`.
  - `types/api/<domain>/<action>/index.ts`: zod for request body/query/path params and response types. Export `...BodyParametersZod`, `...QueryParametersZod`, etc., and inferred types.
  - `constants/*`: shared enumerations/forbidden lists (e.g., `forbiddenUsernames`, `categories`).
- Workflow:
  1) When adding a new endpoint, define request/response schemas here first.
  2) Import schemas in server lambdas for validation and types in clients for strong typing.
  3) When adding DB columns, update the corresponding zod schema and the server `src/database/tables/*` interface.
- Publication: `next.config.ts` transpiles `shared`; server uses it directly; Expo can import the same types/constants.
