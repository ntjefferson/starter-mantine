# Frontend (apps/next) quick reference

- Structure: `app/` (app router entry/layout), `modules/` (page-level modules built with Mantine), `components/` (shared Mantine pieces), `config/` (env + firebase init), `context/AuthContext.tsx` (firebase auth + token + user), `providers/` (React Query + auth wiring), `data/` (React Query hooks per feature), `utils/apiClient.ts` (fetch wrapper).
- Providers: `app/layout.tsx` sets fonts, `ColorSchemeScript`, and wraps the tree with `MantineProvider` (dark scheme, theme overrides) and `Notifications`, then `providers/client.tsx` layers QueryClient + `AuthProvider`.
- Styling/UI: Mantine is the primary UI kit—use `@mantine/core` (and related packages) for components and theming; theme config lives in `app/layout.tsx`. `globals.css` imports Mantine style layers and Tailwind v4 for utility classes; PostCSS is set up with `postcss-preset-mantine`, `postcss-simple-vars` (Mantine breakpoints), and `@tailwindcss/postcss`.
- Data hooks pattern:
  1) Create shared API schema/types in `packages/shared/types/api/<domain>/<action>`.
  2) Implement hook under `data/<domain>/use<Action>/index.ts` using React Query. Pull `token` from `useAuthContext` and pass `Authorization` header to `apiClient`.
  3) On mutations, invalidate relevant queries (see ama hooks for examples).
  4) Type responses with shared zod infer types.
- Auth flow: `AuthContext` listens to Firebase auth, refreshes token, fetches `/auth` via `apiClient`. `token` is required for protected endpoints; use `useAuthContext()` inside hooks/components.
- Routing: Pages under `app` import modules (e.g., `app/page.tsx` -> `modules/HomePage`). For new pages, create module component, then minimal `app/<route>/page.tsx` that renders it.
- Env/config: `config/index.ts` reads `NEXT_PUBLIC_*` for API URL, Firebase config, CloudFront, Stripe publishable key, Recaptcha. Keep consistent with server constants/SSM.
