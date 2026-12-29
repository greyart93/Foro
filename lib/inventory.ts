import type { SortKey } from "@/lib/catalog";

export type SearchParamsRecord = Record<string, string | string[] | undefined>;

export const TYPE_TABS = [
  { value: "ALL", label: "Everything" },
  { value: "CAR", label: "Cars" },
  { value: "BIKE", label: "Bikes" },
  { value: "PART", label: "Parts" },
] as const;

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "mileage", label: "Lowest mileage" },
];

export const PRICE_RANGES: { value: string; label: string; min?: number; max?: number }[] = [
  { value: "any", label: "Any price" },
  { value: "under-2k", label: "Under $2,000", max: 2000 },
  { value: "2k-25k", label: "$2,000 – $25,000", min: 2000, max: 25000 },
  { value: "25k-60k", label: "$25,000 – $60,000", min: 25000, max: 60000 },
  { value: "60k-100k", label: "$60,000 – $100,000", min: 60000, max: 100000 },
  { value: "100k-plus", label: "$100,000+", min: 100000 },
];

export interface InventoryQuery {
  type: "ALL" | "CAR" | "BIKE" | "PART";
  category: string;
  q: string;
  sort: SortKey;
  price: string;
}

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function parseInventoryParams(params: SearchParamsRecord): InventoryQuery {
  const rawType = first(params.type).toUpperCase();
  const type = rawType === "CAR" || rawType === "BIKE" || rawType === "PART" ? rawType : "ALL";
  const rawSort = first(params.sort);
  const sort: SortKey =
    rawSort === "price-asc" || rawSort === "price-desc" || rawSort === "mileage" ? rawSort : "newest";
  const rawPrice = first(params.price);
  const price = PRICE_RANGES.some((range) => range.value === rawPrice) ? rawPrice : "any";
  return {
    type,
    category: first(params.category) || "all",
    q: first(params.q).slice(0, 80),
    sort,
    price,
  };
}

export function getPriceRange(value: string) {
  return PRICE_RANGES.find((range) => range.value === value);
}

export function buildInventoryUrl(query: Partial<InventoryQuery>): string {
  const params = new URLSearchParams();
  if (query.type && query.type !== "ALL") params.set("type", query.type);
  if (query.category && query.category !== "all") params.set("category", query.category);
  if (query.q) params.set("q", query.q);
  if (query.sort && query.sort !== "newest") params.set("sort", query.sort);
  if (query.price && query.price !== "any") params.set("price", query.price);
  const search = params.toString();
  return search ? `/inventory?${search}` : "/inventory";
}

export function hasActiveFilters(query: InventoryQuery): boolean {
  return (
    query.type !== "ALL" || query.category !== "all" || Boolean(query.q) || query.sort !== "newest" || query.price !== "any"
  );
}
