# Backend (apps/server) quick reference

- Structure: `src/lambdas` (api/db handlers), `src/utils` (logger, http wrapper, aws helpers, sendgrid), `src/config` (constants), `src/database` (createDbConnection, dbWrapper, migrations, tables, queries), `src/types` (lambda types), `src/models` (domain models).
- Serverless wiring: add new function in `serverless.yml` under `functions`; set `handler` path (e.g., `src/lambdas/api/<feature>/<name>.handler`), HTTP method/path, and `authorizer: firebaseAuthorizer` if protected. Resources split under `resources/*.yml`.
- API handlers: wrap with `apiWrapper` for zod validation + logging + CORS + optional DB connect. Define schemas in `packages/shared/types/api/...` and import for validation. Use HttpError subclasses in `src/utils/http/errors` for controlled responses. Use `needsDatabase: false` when no DB needed; `customResponse: true` when you return raw response (no JSON wrapper).
- DB tasks: use `dbWrapper` for non-HTTP lambdas needing DB connection (e.g., maintenance jobs).
- Database: Kysely + Postgres via RDS Proxy (`src/database/createDbConnection.ts`). Table interfaces in `src/database/tables` extend shared zod types. Migrations in `src/database/migrations` exported through `index.ts`; run via lambda `src/lambdas/db/migration.ts`.
- Creating migrations:
  1) `node src/database/createMigration.ts --migrationName my_change` (creates timestamped file).
  2) Implement `up/down`; use `sql` for enums/extensions and `db.schema` for tables.
  3) Export in `src/database/migrations/index.ts`.
  4) Run: `yarn runMigration` (serverless invoke local with correct AWS env) or deploy and invoke.
  5) If new tables/columns: update shared zod types and `src/database/tables/*` interfaces.
- Adding new endpoint pattern:
  1) Create shared schema in `packages/shared/types/api/<domain>/<action>/index.ts` (zod request/response).
  2) Implement handler under `src/lambdas/api/<domain>/<action>.ts` using `apiWrapper`, parse schemas, call `db`.
  3) Register in `serverless.yml`.
  4) Add client hook in Next (see frontend note) referencing same shared schema.
- Auth: Firebase authorizer expected; authorizer type is `FirebaseLambdaAuthorizer` (`src/types/index.d.ts`). For new secured routes ensure serverless config references `firebaseAuthorizer`.
- Logging: `src/utils/logger.ts` sets up pino/pino-lambda; call `logger.info/error` with context. `withRequest(event, context)` is called by wrappers for tracing.
- Email: `src/utils/sendgrid.ts` helper; init once and call `sendGridHelper.sendEmail` / `sendQuestionAnswerEmail`.
- Reference: `../../ama/apps/server/src` shows full patterns (authorizer lambda, richer endpoints, additional migrations).
