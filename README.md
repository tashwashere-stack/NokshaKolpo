# NokshaKolpo

[![Frontend CI](https://github.com/tashwashere-stack/NokshaKolpo/actions/workflows/frontend-ci.yml/badge.svg)](https://github.com/tashwashere-stack/NokshaKolpo/actions/workflows/frontend-ci.yml)

**Constraint-driven AI floor planner for safer, more space-efficient factories in Bangladesh.**

NokshaKolpo turns factory requirements into space-optimized 2D layouts, runs automated safety and compliance checks, and predicts evacuation performance before anything is built.

| | |
|---|---|
| **Team** | The Dependants |
| **Competition** | Aethermind 2026 National Innovation Challenge (BUCC) |
| **Category** | 2.5 · Industry and Enterprise Automation |
| **UN SDG target** | 8.8 · Safe and secure working environments for all workers |
| **Live frontend** | https://nokshakolpo.netlify.app |
| **Status** | Round 1 · static frontend mockup |

## Repository layout

```
.
├── NokshaKolpo Front End/     # Next.js static frontend (Round 1 mockup)
│   ├── src/
│   │   ├── app/               # Routes (/ and /planner), global design tokens, favicon
│   │   ├── assets/brand/      # Official NokshaKolpo logo
│   │   ├── components/        # UI primitives, landing sections, planner, customizer, tier gating
│   │   └── lib/               # Typed content, mock data, planner state, customizer engine, tiers
│   ├── docs/COMPLIANCE.md     # Aethermind rulebook checklist for this codebase
│   ├── netlify.toml           # Netlify build & headers
│   └── README.md              # Frontend documentation
├── .github/workflows/         # CI: lint, typecheck and build on every push / PR
├── LICENSE                    # MIT
└── README.md                  # You are here
```

Backend services (FastAPI geometry engine, OR-Tools CP-SAT / Shapely solver, ML ranking) will be added in their own top-level folders during the build phase that starts **11 Dec 2026, 12:00 PM**, as Rulebook §5.3 requires.

## Quick start

```bash
cd "NokshaKolpo Front End"
npm ci
npm run dev        # http://localhost:3000
```

| Command | Purpose |
|---|---|
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript) |
| `npm run typecheck` | `next typegen && tsc --noEmit` |
| `npm run build` | Static export to `out/` |

Requires Node.js ≥ 20.9; `.nvmrc` pins 22.

## Deployment

The frontend is hosted on Netlify at https://nokshakolpo.netlify.app. To deploy from this repository, connect it in Netlify and set **Base directory** to `NokshaKolpo Front End`. The build command and publish directory come from `netlify.toml`.

## Round 1 compliance

- **Frontend only:** no backend, database, API or AI/ML code before 11 Dec 2026, 12:00 PM (Rulebook §3.2, §5.3).
- **Data:** illustrative, projected and sourced figures are labelled as such in the UI.
- **AI tools:** use of AI tools and third-party libraries is disclosed in the [frontend README](./NokshaKolpo%20Front%20End/README.md#ai-and-third-party-tool-disclosure-rulebook-72) (Rulebook §7.2).
- **Full checklist:** [`docs/COMPLIANCE.md`](./NokshaKolpo%20Front%20End/docs/COMPLIANCE.md).

## License

[MIT](./LICENSE) © 2026 The Dependants.
