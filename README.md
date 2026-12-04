# SteppeStep

SteppeStep is a Mongolian-first English-learning PWA designed for learners who need an accessible, guided alternative to paid or limited local practice options. The learning path currently exposes the reviewed A1 content and keeps A2–C2 as an honest roadmap while those levels are being expanded with richer reading, listening, writing, and AI-feedback activities. It is deployed publicly at https://steppestep.onrender.com.

The project requires Node.js 22 or newer for the current Vite/Rolldown production build.

## DevOps workflow

This project includes two lightweight DevOps tools:

- **GitHub Actions** (`.github/workflows/ci.yml`) runs `npm ci`, linting, the curriculum check, and a production build on every push and pull request. A failed check blocks an unsafe change from being merged.
- **Docker + Nginx** (`Dockerfile`, `nginx.conf`) creates the same production image on every machine and serves the PWA with the correct React fallback routing.
- **Render** builds the repository Dockerfile and serves the production image over HTTPS at `https://steppestep.onrender.com`. The service is connected to the `main` branch, so a new pushed commit can trigger a new deployment.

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

## Public deployment

The production service is a Render Docker web service using the repository `Dockerfile`. Render supplies the two public Vite values as Docker build arguments:

```text
VITE_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
VITE_SUPABASE_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY
```

The public Supabase key is intended for browser use. It must not be replaced with a `service_role` or secret key. The private `ANTHROPIC_API_KEY` remains a Supabase Edge Function secret.

For authentication in production, Supabase Authentication URL Configuration uses:

```text
Site URL: https://steppestep.onrender.com/
Additional Redirect URL: https://steppestep.onrender.com/**
```

The local redirect `http://localhost:5173/**` may remain for local development. The local Docker smoke-test address `http://localhost:18080` is accessible only from the machine running the container; the Render address is the public website.

Authenticated desktop views and the login screen use an 80% application scale so the first screen and its supporting panels fit comfortably on screen. The responsive layout stays unchanged on smaller devices.

## Curriculum status

The curriculum checker verifies lexical order, duplicate sentences, Mongolian translations, unique answer targets, and grammar metadata. It does not certify CEFR difficulty by itself. Each lesson therefore carries a presentation status:

- `reviewed`: available in the student path (currently A1).
- `draft`: retained for development and teacher inspection.
- `coming_soon`: shown as a roadmap item but not presented as completed student content (currently A2–C2).

Adaptive question difficulty is stored separately from proficiency evidence. A student’s skill label is promoted only after repeated evidence at that CEFR band; the old one-to-three-star difficulty value is not used as a level claim.

Vocabulary content is being migrated through a spreadsheet-friendly CSV rather
than maintained as one large hand-written JavaScript file. Start with the
current curriculum seed, review it in a spreadsheet, then validate it:

```bash
npm run vocabulary:export       # creates data/vocabulary.csv
npm run vocabulary:check -- data/vocabulary.csv
npm run vocabulary:build       # creates the app-readable JSON catalog
npm run vocabulary:review -- data/vocabulary.csv --level=A2
npm run vocabulary:review-a2-senses # creates data/review/a2-sense-review.csv
npm run vocabulary:add-sense-fields # one-time migration for context-aware meanings
npm run vocabulary:split-a2-senses  # splits approved polysemy into stable IDs
npm run vocabulary:add-form-links   # links grammar forms such as took -> take
npm run readings:check         # validates passage metadata and vocabulary links
npm run release:readiness      # reports which levels are safe to unlock
```

The template is `data/vocabulary-template.csv`. Mark a row `reviewed` only
after its Mongolian gloss, sense key, frequency band, and bilingual example have
been checked. `sense_key` identifies the intended meaning for the lesson (for
example, `cost-as-price` versus `cost-as-expense`); `usage_note` records the
context or grammar constraint when a lemma has more than one Mongolian gloss.
Polysemous A2 entries are split into stable sense IDs while retaining the
original surface ID for existing lesson references. Grammar-specific forms
such as `took` and `studies` retain their surface form but point to a
`base_lemma` so they are not mistaken for separate vocabulary lemmas.
The app tracks each lemma as `seen`, `recalled`, or `used`; encountering
a word in a passage does not automatically count it as mastered.

Untranslated A2 candidates are kept separately in
`data/review/a2-candidate-lemmas.csv`; they are not part of the app catalog
until Mongolian translations and examples are supplied. Verify that candidate
IDs are unique and separate from the catalog with
`npm run vocabulary:check-a2-candidates`. To create machine-translated draft
glosses and import them into the catalog, run
`npm run vocabulary:translate-a2`; those rows still require human review.

Use `vocabulary:review` to see the release queue by CEFR level. It reports rows
that still need a Mongolian gloss, sense key, frequency band, bilingual examples,
or a usage note for multi-meaning entries; it does not mark anything reviewed
automatically. Add `--output=data/review/a2.csv`
to create a spreadsheet-ready batch without changing the source catalog.

`data/vocabulary.csv` remains the source of truth. The build command converts
it to `src/data/generated/vocabulary.json` for fast browser lookups; generated
data should be rebuilt after each CSV review rather than edited by hand.

The graded-reading pilot is available from the student sidebar. It records
passage exposure, provides clickable Mongolian glosses, and checks
comprehension without promoting every encountered word to mastered
vocabulary. The two A1 passages are reviewed and available; two A2, two B1,
two B2, two C1, and two C2 passages are modeled as locked `coming_soon`
content so they can be reviewed before release. Additional level-specific passages can be added to
`src/data/readings.js` using the same structure.

To release a change, push it to `main`:

```bash
git add .
git commit -m "Describe the change"
git push origin main
```

Render then builds the Dockerfile and deploys the updated service. A deploy is complete when the service reports `Deploy succeeded` and the public URL returns the login page.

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

For the deployed smoke test, open the public URL and refresh these application areas through the interface: student home, profile, games, weekly exam, mistakes, AI tutor, and teacher dashboard. Verify that authentication, progress persistence, teacher sharing, weekly-exam history/unlocks, and AI tutor requests work after a fresh login.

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
