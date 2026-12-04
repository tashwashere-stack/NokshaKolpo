/**
 * Pitch-deck content, kept as typed data so sections stay presentational.
 * Figures are taken verbatim from the NokshaKolpo Round 1 deck.
 */
import type { Tint } from "@/components/ui/Glass";

export const PROJECT = {
  name: "NokshaKolpo",
  team: "The Dependants",
  category: { code: "2.5", name: "Industry and Enterprise Automation" },
  sdg: { code: "8.8", name: "Safe & secure working environments for all" },
  tagline: "Optimize industrial space without compromising worker safety.",
  summary:
    "A constraint-driven AI floor planner generating space-optimized, evacuation-verified 2D facility layouts from structured user inputs.",
} as const;

export const PROBLEMS = [
  {
    title: "Inefficient space use",
    body: "Sub-optimal placement reduces usable factory floor capacity.",
    icon: "grid",
  },
  {
    title: "Workplace safety risks",
    body: "Blocked exits and narrow aisles create evacuation risks.",
    icon: "alert",
  },
] as const;

export const MARKET = {
  target: "Mid-sized RMG factories, warehouses and safety consultants.",
  sizing: [
    { key: "TAM", value: 46110, display: "46,110", label: "BD factories (BBS)", tint: "teal" as Tint },
    { key: "SAM", value: 3900, display: "3,900+", label: "Export RMG & EPZs", tint: "sky" as Tint },
    { key: "SOM", value: 75, display: "50–75", label: "Pilots & consultants", tint: "amber" as Tint },
  ],
  gap: {
    completed: 641,
    total: 1861,
    note: "Only 34% of RSC factories completed full initial safety remediation (RSC, 2025); standard CAD lacks automated egress optimization.",
  },
} as const;

export const GO_TO_MARKET = [
  { title: "Direct B2B outreach", body: "Live demos to factory managers, warehouses and safety consultants." },
  { title: "Zone partnerships", body: "Onboarding via BSCIC, BEPZA industrial estates and audit firms." },
  { title: "Freemium audit demos", body: "Self-serve sample layouts and evacuation scorecards before purchase." },
] as const;

export const FLOW_STEPS = [
  {
    n: 1,
    title: "Constraint-based 2D layout generation",
    body: "Describe the facility footprint, headcount, zones and exits — candidate layouts are placed under hard constraints.",
  },
  {
    n: 2,
    title: "Automated safety & compliance checklist",
    body: "Every candidate is validated against aisle widths, exit counts, travel distances and fire-separation rules.",
  },
  {
    n: 3,
    title: "Disaster and evacuation evaluation",
    body: "Simulated egress flags bottlenecks and estimates total evacuation time before anything is built.",
  },
] as const;

export const VALUE_PILLARS = [
  { title: "Automated space optimization", icon: "frame", tint: "teal" as Tint },
  { title: "Integrated safety intelligence", icon: "shield", tint: "sky" as Tint },
  { title: "Predictive evacuation analysis", icon: "route", tint: "violet" as Tint },
] as const;

export const ARCHITECTURE = [
  {
    title: "Geometry Engine",
    items: ["Placement", "Validation", "Evacuation"],
    stack: "OR-Tools CP-SAT | Shapely | Graph Algorithms",
  },
  {
    title: "Interactive Frontend",
    items: ["2D layout representation", "Interactive layout"],
    stack: "React / Next.js | HTML5 Canvas / Konva.js",
  },
  {
    title: "AI and ML",
    items: ["Input extraction", "Congestion prediction", "Safe layout ranking"],
    stack: "NLP Rule Parse | XGBoost",
  },
] as const;

export const UNIT_ECONOMICS = [
  { label: "Blended ARPU", value: "৳24,000/mo", accent: "white" as const },
  { label: "Blended CAC", value: "৳35,000", accent: "white" as const },
  { label: "LTV : CAC (24 mo)", value: "16.5 : 1", accent: "teal" as const },
  { label: "CAC payback", value: "< 1.5 mos", accent: "white" as const },
  { label: "Factory ROI (20k sq ft)", value: "৳18L–৳33L saved", accent: "amber" as const },
] as const;

export const METRICS = {
  pre: [
    { value: "100%", label: "CP-SAT and Shapely rule pass rate" },
    { value: "Optimal", label: "NLP → JSON parameters" },
    { value: "Δ Egress", label: "Optimal vs sub-optimal models" },
    { value: "Latency", label: "End-to-end solve in seconds" },
  ],
  post: [
    { value: "Amount", label: "Active layouts generated" },
    { value: "Demo → Paid", label: "Freemium conversion rate" },
  ],
} as const;

export const SCALABILITY = ["BSCIC and BEPZA", "Local industrial sectors", "South & SE Asia"] as const;

export const ADVANTAGES = [
  { title: "Hybrid architecture", body: "Exact CP-SAT geometry with ML ranking — verifiable, not a prompt wrapper." },
  { title: "Hyper-localized", body: "Rules modelled on Bangladesh's BNBC and DIFE requirements." },
  {
    title: "Solving the data gap",
    body: "Proprietary data flywheel.",
    children: ["Synthetic & live audit", "Egress bottleneck dataset", "Sharper XGBoost ranking"],
  },
] as const;
