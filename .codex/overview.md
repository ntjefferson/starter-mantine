# Starter Template Overview

- Monorepo layout: `apps/server` (AWS Serverless Lambdas + Postgres via Kysely), `apps/next` (Next 16 app router, gluestack/nativewind, React Query, Firebase auth), `apps/expo-app` (Expo starter), `packages/shared` (constants + zod types). Path alias `@/` to app roots; shared imported as `@/shared`.
- Tooling: turborepo (`yarn dev`/`build`/`clean`); Next transpiles `shared` (`next.config.ts`). Server uses Serverless Framework v3 with esbuild. Strict TS configs across apps.
- Environments: env config pulled from `.env`/SSM; server constants in `apps/server/src/config/constants.ts`; client config in `apps/next/config/index.ts`.
- Patterns to copy from reference project: `../../ama` has richer examples of lambdas, shared API schemas, data hooks, and module organization; mirror that style when expanding this starter.
