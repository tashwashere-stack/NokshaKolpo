# Aethermind 2026 rulebook: repository compliance checklist

Status of this frontend repository against the rules that apply to it. The rule numbers refer to the Aethermind 2026 Official Rulebook.

## Round 1 submission 

| Rule | Requirement | Status |
|---|---|---|
| §3.2 (3) | Public GitHub repo **created on or after 25 Nov 2026** | ✅ https://github.com/tashwashere-stack/NokshaKolpo, created 4 Dec 2026. |
| §3.2 (3) | Before 11 Dec 12:00 PM, the repo holds **only the static Round 1 frontend mockup and documentation** | ✅ `output: "export"`, no API routes, no server actions, no backend/DB/AI code. All results are fixtures in `src/lib/planner/mockLayouts.ts`. |
| §3.2 (4) | **Publicly accessible deployed link** (Vercel, Netlify, GitHub Pages…) | ✅ https://nokshakolpo.netlify.app (Netlify, public). |
| §3.4 | Mockup "clearly demonstrates the core user flow" (15% of the score) | ✅ `/planner/` covers inputs → layout → safety checklist → evacuation. |
| §5.3 | No pre-built backend logic, database schemas, API integrations or AI/ML models before 11 Dec | ✅ No backend, API, database or ML code. Planner results are fixtures. The customizer's predicted score is a deterministic in-browser heuristic (`src/lib/customizer/evaluate.ts`: grid flood-fill + corridor widths), labelled in the UI and code as a preview, not the CP-SAT/Shapely engine or the XGBoost model. Tier gating is a simulated `localStorage` value, not auth. ⚠️ If the organisers read "geometry logic" strictly, ask them whether a client-side heuristic is allowed in the Round 1 mockup. |
| §3.2 (1), (2) | ✅ Pitch deck PDF (≤ 7 pages, "Anyone with the link") and YouTube pitch (≤ 3 min) | Outside this repo. 

## General rules

| Rule | Requirement | Status |
|---|---|---|
| §7.1 | Open-source licence (MIT / Apache 2.0) | ✅ `LICENSE` (MIT) |
| §7.2 | List AI tools, outside APIs and open-source tools in `README.md` | ✅ See "AI and third-party tool disclosure" |
| §7.2 | Label or watermark any image/video made fully by AI | ✅ None used |
| §2.0 | Name a specific SDG target | ✅ SDG 8.8 shown on the landing page, planner header and footer |


