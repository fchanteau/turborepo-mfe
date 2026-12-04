export const containerTypeGroups = {
  dry: { label: "Dry", types: ["20ST", "40ST", "40HC", "45HC"] },
  reefer: { label: "Reefer", types: ["20RF", "40RH"] },
  special: { label: "Special", types: ["20OT", "40OT", "20FR", "40FR"] },
} as const;

export type ContainerType = (typeof containerTypeGroups)[keyof typeof containerTypeGroups]["types"][number];

export const containerTypes: ContainerType[] = Object.values(containerTypeGroups).flatMap((group) => group.types);

/** First day (ISO date) of each displayed week. */
export const weeks: string[] = Array.from({ length: 7 }, (_, index) => {
  const date = new Date(Date.UTC(2026, 0, 5 + index * 7));
  return date.toISOString().slice(0, 10);
});

export type SupplyDemandRowKind = "total" | "location" | "category" | "flow";

export interface SupplyDemandRow {
  id: string;
  kind: SupplyDemandRowKind;
  label: string;
  /** Secondary label, e.g. the location's city. */
  description?: string;
  /** Units per container type and week, keyed by `valueKey()`. */
  values: Record<string, number>;
  children?: SupplyDemandRow[];
}

export const valueKey = (containerType: ContainerType, week: string) => `${containerType}|${week}`;

type Category = "stocks" | "supply" | "demand";

const flowsByCategory: Record<Category, { label: string; flows: string[] }> = {
  stocks: { label: "Stocks", flows: ["Available", "Damaged"] },
  supply: { label: "Supply", flows: ["Maritime Repo IN", "On Hire", "Import return"] },
  demand: { label: "Demand", flows: ["Maritime Repo OUT", "Inland Repo OUT", "Off Hire", "Empty pick up"] },
};

export const locations = [
  { code: "CNSHA", city: "Shanghai" },
  { code: "CNSHADZDL", city: "Zidong Yangshan" },
  { code: "CNSHADYTP", city: "Yangshan Deep Water Port" },
];

// Deterministic pseudo-random units, so the mock data is stable between reloads.
function mockUnits(seed: string): number {
  let hash = 2166136261;
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return hash % 120;
}

const allKeys = containerTypes.flatMap((type) => weeks.map((week) => valueKey(type, week)));

function combine(rows: SupplyDemandRow[], sign: (row: SupplyDemandRow) => number = () => 1): Record<string, number> {
  return Object.fromEntries(
    allKeys.map((key) => [key, rows.reduce((sum, row) => sum + sign(row) * (row.values[key] ?? 0), 0)]),
  );
}

function buildCategory(locationCode: string, category: Category): SupplyDemandRow {
  const { label, flows } = flowsByCategory[category];
  const children = flows.map<SupplyDemandRow>((flow) => ({
    id: `${locationCode}-${category}-${flow}`,
    kind: "flow",
    label: flow,
    values: Object.fromEntries(allKeys.map((key) => [key, mockUnits(`${locationCode}${flow}${key}`)])),
  }));
  return { id: `${locationCode}-${category}`, kind: "category", label, values: combine(children), children };
}

const allLocationRows = locations.map<SupplyDemandRow>(({ code, city }) => {
  const children = (["stocks", "supply", "demand"] as const).map((category) => buildCategory(code, category));
  return {
    id: code,
    kind: "location",
    label: code,
    description: city,
    // Balance = stocks + supply − demand.
    values: combine(children, (row) => (row.id.endsWith("-demand") ? -1 : 1)),
    children,
  };
});

/** Rows of the given locations, with totals computed on these locations only. */
export function getSupplyDemandRows(locationCodes: string[]): SupplyDemandRow[] {
  const locationRows = allLocationRows.filter((row) => locationCodes.includes(row.id));
  const stockRows = locationRows.flatMap(
    (location) => location.children?.filter((row) => row.id.endsWith("-stocks")) ?? [],
  );
  return [
    { id: "balance-total", kind: "total", label: "Balance Total", values: combine(locationRows) },
    { id: "total-empty-stock", kind: "total", label: "Total empty stock", values: combine(stockRows) },
    ...locationRows,
  ];
}
