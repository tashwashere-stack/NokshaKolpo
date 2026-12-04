/**
 * Revenue-stream tiers (pitch deck, slide 5) and the features each one unlocks.
 * The "active tier" is a simulated account for demos — there is no auth or billing in Round 1.
 */
export type TierId = "freemium" | "factory-pro" | "consultant" | "enterprise";

export type Feature = "layouts" | "compliancePdf" | "customizer" | "predictiveScore" | "whiteLabel" | "gisApi";

export type Tier = {
  id: TierId;
  name: string;
  short: string;
  buyer: string;
  price: string;
  priceNote: string;
  scope: string;
  featured?: boolean;
  features: ReadonlySet<Feature>;
};

export const FEATURE_LABELS: Record<Feature, string> = {
  layouts: "Constraint-based layout generation",
  compliancePdf: "BNBC/DIFE compliance PDFs",
  customizer: "Drag-and-drop floor-plan customizer",
  predictiveScore: "Live predicted safety score",
  whiteLabel: "White-label client audits",
  gisApi: "Master plot zoning & GIS API",
};

export const TIERS: ReadonlyArray<Tier> = [
  {
    id: "freemium",
    name: "Freemium",
    short: "Freemium",
    buyer: "Small workshops, trial factory",
    price: "৳0",
    priceNote: "/ mo",
    scope: "1 floor (≤ 5k sq ft), basic check",
    features: new Set<Feature>(["layouts"]),
  },
  {
    id: "factory-pro",
    name: "Factory Pro",
    short: "Factory Pro",
    buyer: "Mid-sized RMG & FMCG",
    price: "৳18k",
    priceNote: "/ mo",
    scope: "Unlimited layouts, BNBC/DIFE PDFs",
    featured: true,
    features: new Set<Feature>(["layouts", "compliancePdf"]),
  },
  {
    id: "consultant",
    name: "Consultant Suite",
    short: "Consultant",
    buyer: "Safety & audit agencies",
    price: "৳55k",
    priceNote: "/ mo",
    scope: "15 client plants, white-label audits",
    features: new Set<Feature>(["layouts", "compliancePdf", "customizer", "predictiveScore", "whiteLabel"]),
  },
  {
    id: "enterprise",
    name: "Estate Enterprise",
    short: "Enterprise",
    buyer: "BEPZA, BSCIC & groups",
    price: "৳12–18L",
    priceNote: "/ yr",
    scope: "Master plot zoning & GIS API",
    features: new Set<Feature>(["layouts", "compliancePdf", "customizer", "predictiveScore", "whiteLabel", "gisApi"]),
  },
];

export const DEFAULT_TIER: TierId = "freemium";

export function getTier(id: TierId): Tier {
  return TIERS.find((t) => t.id === id) ?? TIERS[0]!;
}

export function hasFeature(id: TierId, feature: Feature): boolean {
  return getTier(id).features.has(feature);
}

export function isTierId(value: unknown): value is TierId {
  return typeof value === "string" && TIERS.some((t) => t.id === value);
}
