# NokshaKolpo — Frontend (Round 1 static mockup)

> Constraint-driven AI floor planner that generates space-optimized, evacuation-verified 2D facility layouts for Bangladesh's factories.

| | |
|---|---|
| **Team** | The Dependants |
| **Competition** | Aethermind 2026 National Innovation Challenge (BUCC) |
| **Category** | 2.5 · Industry and Enterprise Automation |
| **UN SDG target** | **8.8** · Protect labour rights and promote safe and secure working environments for all workers |
| **Stage** | Round 1 · static frontend mockup / frontend-only UI prototype |
| **Live mockup** | https://nokshakolpo.netlify.app |

> [!IMPORTANT]
> **This repository is a frontend-only prototype.** Every layout, score, checklist result and evacuation time shown is **illustrative mock data** in `src/lib/planner/mockLayouts.ts`. There is no backend, database, API integration, solver or AI/ML code. Rulebook §3.2 and §5.3 ban those until **11 Dec 2026, 12:00 PM**.

## What the prototype shows

**Landing page (`/`)** walks through the pitch deck: problem, market sizing (TAM/SAM/SOM), go-to-market, solution and user flow, unique value proposition, technical architecture, **revenue streams** (pricing tiers), key metrics, scalability and unfair advantage.

**Revenue streams & simulated accounts.** The pricing matrix lists the four plans:

| Plan | Buyer | Price | Included scope |
|---|---|---|---|
| Freemium | Small workshops, trial factory | ৳0 / mo | 1 floor (≤ 5k sq ft), basic check |
| Factory Pro | Mid-sized RMG & FMCG | ৳18k / mo | Unlimited layouts, BNBC/DIFE PDFs |
| Consultant Suite | Safety & audit agencies | ৳55k / mo | 15 client plants, white-label audits |
| Estate Enterprise | BEPZA, BSCIC & groups | ৳12–18L / yr | Master plot zoning & GIS API |

The **account tier switcher** (in the pricing section, the planner and the header) simulates the active subscription so reviewers can test tier-gated features. The choice is stored in `localStorage`. There is no auth or billing in Round 1.

**Planner (`/planner/`)** demonstrates the core 3-step user flow:

1. **Facility inputs → constraint-based 2D layout generation.** You enter the footprint, headcount, exits and a space ↔ safety priority, or load one of three sample facilities. A simulated pipeline then produces three ranked candidate layouts. In the interactive SVG floor plan you can select zones and toggle layers (zones, exit paths, labels, grid).
2. **Automated safety & compliance checklist.** Each check has a pass, warning or fail status and you can filter by it. Each one expands to show the measured value, the required value and an explanation. Zones involved in a failure are outlined on a mini-map.
3. **Disaster & evacuation evaluation.** Animated egress playback with play, pause, reset and a time scrubber. It also shows the predicted bottleneck and compares egress time (Δ) across candidates. You can export a JSON report of the run.
4. **Customize (Consultant Suite & Estate Enterprise only).** A drag-and-drop floor-plan editor seeded from the chosen layout:
   - Drag machinery zones, emergency exits, assembly aisles, fire extinguishers, storage racks and electrical panels from the palette and reposition them freely. Blocks snap to a 0.5 m grid, and exits snap to the nearest wall.
   - Works with mouse, touch and pen through pointer events. From the keyboard: arrow keys move (Shift = 2 m), `R` rotates, `D` duplicates, `Delete` removes, and ⌘/Ctrl+Z undoes.
   - A **predicted safety & compliance score** (0–100) updates live. Sub-scores cover emergency exit accessibility, evacuation flow / bottlenecks, and BNBC/DIFE compliance, alongside an 8-rule checklist. Worst-case routes and bottlenecks are drawn on the plan, and any failed rule caps the score at 69.
   - On Freemium and Factory Pro the plan is shown read-only behind a lock overlay with an upgrade CTA. The scoring engine doesn't run on those tiers.

> [!NOTE]
> The predicted score comes from a small, deterministic in-browser heuristic in `src/lib/customizer/evaluate.ts`: a grid flood-fill for walking distance plus corridor-width sampling. It is **not** the production geometry engine (OR-Tools CP-SAT / Shapely) or the XGBoost ranking model, and it calls no backend, API or ML model. Its thresholds are reference values pending BNBC 2020 / DIFE verification.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, `output: "export"`, fully static) |
| UI | React 19, TypeScript 5.9 (strict) |
| Styling | Tailwind CSS v4 with design tokens in `src/app/globals.css` |
| Floor plan | Hand-written SVG (`src/components/planner/FloorPlan.tsx`). The production build plans HTML5 Canvas / Konva.js. |
| Fonts | Syne, Albert Sans, JetBrains Mono, matching the pitch deck (SIL OFL, via `next/font`) |

### Project structure

```
src/
  app/                 # routes: / and /planner, global tokens
  components/
    ui/                # reusable tinted-glass primitives (Glass, Button, Badge, Segmented, Toggle, Stat, ProgressBar, Icon)
    landing/           # pitch-deck sections
    planner/           # planner steps, FloorPlan SVG, candidate list
    customizer/        # drag-and-drop canvas, block palette, inspector, score panel
    tier/              # tier switcher and tinted-glass lock overlay
  lib/
    content.ts         # deck copy and figures as typed data
    planner/           # types, mock layouts, display helpers, state (useReducer) and evacuation playback hooks
    customizer/        # block specs, reducer with undo/redo, in-browser score heuristic
    tiers.ts, useTier.ts  # pricing tiers, feature gates, simulated-account store
docs/COMPLIANCE.md     # rulebook checklist for this codebase
```

## Getting started

```bash
cd "NokshaKolpo Front End"   # from the repository root
npm ci
npm run dev          # http://localhost:3000
npm run lint         # ESLint (next/core-web-vitals + typescript)
npm run typecheck    # next typegen && tsc --noEmit
npm run build        # static site in ./out
```

### Deploying (public link required for Round 1)

- **Netlify (current host):** `netlify.toml` is included. Redeploy with `npm run build && npx netlify-cli deploy --prod --dir=out`, or connect the GitHub repo in Netlify with **Base directory** `NokshaKolpo Front End` to deploy on every push.
- **Vercel:** import the repo. The build command is `npm run build` and the output directory is `out`.
- **GitHub Pages (project site):** build with `PAGES_BASE_PATH=/<repo-name> npm run build`, then publish `out/`.

## Accessibility

- Semantic landmarks, a skip link, and one `h1` per page.
- Every control is keyboard operable: segmented controls use arrow keys, switches use `role="switch"`, and floor-plan zones are focusable buttons.
- Generation progress is announced through an `aria-live` region.
- Visible focus rings, and text contrast tuned for glass surfaces.
- If `backdrop-filter` is unsupported, surfaces fall back to an opaque fill.
- `prefers-reduced-motion` turns off animation.

## AI and third-party tool disclosure (Rulebook §7.2)

- **AI coding assistant:** Claude (Anthropic), used through Claude Code, helped scaffold and write the frontend code, styles and documentation in this repository. The team reviewed and owns all output.
- **AI-generated images/video:** none in the UI. The NokshaKolpo logo (`src/assets/brand/nokshakolpo-logo.png`) is supplied by the team and used unmodified. (If the team generated the logo with an AI tool, label it here per §7.2.)
- **Open-source libraries:** Next.js (MIT), React (MIT), Tailwind CSS (MIT), TypeScript (Apache-2.0), ESLint (MIT), and the Google Fonts Syne, Albert Sans and JetBrains Mono (SIL OFL 1.1).
- **Data cited in the UI:** Bangladesh Bureau of Statistics (factory count) and RMG Sustainability Council 2025 (remediation progress), as referenced in the team's pitch deck.

## License

[MIT](../LICENSE) © 2026 The Dependants. Teams keep 100% ownership of their products and code (Rulebook §7.1).
