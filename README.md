# SteppeStep

Mongolian-first English learning PWA for a structured A1→C2 learning journey.

## DevOps workflow

This project includes two lightweight DevOps tools:

- **GitHub Actions** (`.github/workflows/ci.yml`) runs `npm ci`, linting, the curriculum check, and a production build on every push and pull request. A failed check blocks an unsafe change from being merged.
- **Docker + Nginx** (`Dockerfile`, `nginx.conf`) creates the same production image on every machine and serves the PWA with the correct React fallback routing.

Run the container locally:

```bash
docker build -t steppestep .
docker run --rm -p 5173:80 steppestep
```

If the deployed build needs Supabase, pass the public Vite settings at build time:

```bash
docker build -t steppestep \
  --build-arg VITE_SUPABASE_URL="https://YOUR-PROJECT.supabase.co" \
  --build-arg VITE_SUPABASE_KEY="YOUR_PUBLIC_ANON_KEY" .
```

Never put `ANTHROPIC_API_KEY` in the Docker image or frontend; keep it in Supabase Edge Function secrets.

## Supabase persistence

The browser always keeps an offline copy of progress. When a student is signed in,
the app backs it up in `progress.state` and mirrors mistakes, flashcard reviews,
and weekly exam results into queryable tables. Apply the schema once in the
Supabase SQL Editor:

```bash
# From a linked Supabase project:
npx supabase db push --remote
```

If the CLI is not linked, open `supabase/migrations/20261126_progress_tables.sql`
in the SQL Editor and run it after the base `supabase/schema.sql`. Until these
tables are installed, sign-in and the JSON progress backup continue to work.

## Local development

```bash
npm install
npm run dev -- --port 5173
```

Useful checks:

```bash
npm run lint
npm run check
npm run build
```

---

## Original Vite notes

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
