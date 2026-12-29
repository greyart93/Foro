import { isDatabaseConfigured } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { demoListings } from "@/lib/seed-data";
import type { Hotspot, ListingDTO, ListingStatusValue, ListingTypeValue } from "@/lib/types";

export type SortKey = "newest" | "price-asc" | "price-desc" | "mileage";

export interface ListingFilters {
  type?: ListingTypeValue | "ALL";
  category?: string;
  q?: string;
  sort?: SortKey;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
}

type ListingRow = Awaited<ReturnType<typeof prisma.listing.findFirstOrThrow>>;

function parseHotspots(value: unknown): Hotspot[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const h = item as Record<string, unknown>;
    if (typeof h.x !== "number" || typeof h.y !== "number") return [];
    return [
      {
        x: h.x,
        y: h.y,
        label: typeof h.label === "string" ? h.label : "",
        detail: typeof h.detail === "string" ? h.detail : "",
      },
    ];
  });
}

export function toListingDTO(row: ListingRow): ListingDTO {
  return {
    id: row.id,
    slug: row.slug,
    type: row.type,
    category: row.category,
    title: row.title,
    tagline: row.tagline,
    brand: row.brand,
    model: row.model,
    year: row.year,
    price: row.price,
    compareAtPrice: row.compareAtPrice,
    mileage: row.mileage,
    condition: row.condition,
    fuel: row.fuel,
    transmission: row.transmission,
    engine: row.engine,
    power: row.power,
    torque: row.torque,
    zeroToSixty: row.zeroToSixty,
    topSpeed: row.topSpeed,
    color: row.color,
    colorHex: row.colorHex,
    stock: row.stock,
    status: row.status,
    featured: row.featured,
    description: row.description,
    highlights: row.highlights,
    features: row.features,
    images: row.images,
    spinFrames: row.spinFrames,
    hotspots: parseHotspots(row.hotspots),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function filterDemo(filters: ListingFilters): ListingDTO[] {
  let items = demoListings.filter((item) => item.status === "PUBLISHED");
  if (filters.type && filters.type !== "ALL") items = items.filter((item) => item.type === filters.type);
  if (filters.category && filters.category !== "ALL") items = items.filter((item) => item.category === filters.category);
  if (filters.featured) items = items.filter((item) => item.featured);
  if (filters.minPrice !== undefined) items = items.filter((item) => item.price >= filters.minPrice!);
  if (filters.maxPrice !== undefined) items = items.filter((item) => item.price <= filters.maxPrice!);
  if (filters.q) {
    const q = filters.q.toLowerCase();
    items = items.filter((item) =>
      [item.title, item.tagline, item.category, item.brand, item.model].join(" ").toLowerCase().includes(q),
    );
  }
  const sorted = [...items];
  switch (filters.sort) {
    case "price-asc":
      sorted.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      sorted.sort((a, b) => b.price - a.price);
      break;
    case "mileage":
      sorted.sort((a, b) => (a.mileage ?? 0) - (b.mileage ?? 0));
      break;
    default:
      sorted.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }
  return sorted;
}

export async function getPublishedListings(filters: ListingFilters = {}): Promise<ListingDTO[]> {
  if (!isDatabaseConfigured()) return filterDemo(filters);

  const where: Record<string, unknown> = { status: "PUBLISHED" };
  if (filters.type && filters.type !== "ALL") where.type = filters.type;
  if (filters.category && filters.category !== "ALL") where.category = filters.category;
  if (filters.featured) where.featured = true;
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.price = {
      ...(filters.minPrice !== undefined ? { gte: filters.minPrice } : {}),
      ...(filters.maxPrice !== undefined ? { lte: filters.maxPrice } : {}),
    };
  }
  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: "insensitive" } },
      { tagline: { contains: filters.q, mode: "insensitive" } },
      { category: { contains: filters.q, mode: "insensitive" } },
      { brand: { contains: filters.q, mode: "insensitive" } },
      { model: { contains: filters.q, mode: "insensitive" } },
    ];
  }

  const orderBy =
    filters.sort === "price-asc"
      ? { price: "asc" as const }
      : filters.sort === "price-desc"
        ? { price: "desc" as const }
        : filters.sort === "mileage"
          ? { mileage: "asc" as const }
          : { createdAt: "desc" as const };

  try {
    const rows = await prisma.listing.findMany({ where, orderBy });
    return rows.map(toListingDTO);
  } catch (error) {
    console.error("[catalog] falling back to demo data:", error);
    return filterDemo(filters);
  }
}

export async function getFeaturedListings(limit = 4): Promise<ListingDTO[]> {
  if (!isDatabaseConfigured()) {
    return filterDemo({ featured: true }).slice(0, limit);
  }
  try {
    const rows = await prisma.listing.findMany({
      where: { status: "PUBLISHED", featured: true },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    if (rows.length > 0) return rows.map(toListingDTO);
  } catch (error) {
    console.error("[catalog] falling back to demo data:", error);
  }
  return filterDemo({ featured: true }).slice(0, limit);
}

export async function getListingBySlug(slug: string): Promise<ListingDTO | null> {
  if (isDatabaseConfigured()) {
    try {
      const row = await prisma.listing.findUnique({ where: { slug } });
      if (row) return toListingDTO(row);
    } catch (error) {
      console.error("[catalog] falling back to demo data:", error);
    }
  }
  return demoListings.find((item) => item.slug === slug) ?? null;
}

export async function getRelatedListings(listing: ListingDTO, limit = 3): Promise<ListingDTO[]> {
  const all = await getPublishedListings();
  const sameType = all.filter((item) => item.id !== listing.id && item.type === listing.type);
  const others = all.filter((item) => item.id !== listing.id && item.type !== listing.type);
  return [...sameType, ...others].slice(0, limit);
}

export async function getCategories(): Promise<string[]> {
  const all = await getPublishedListings();
  return Array.from(new Set(all.map((item) => item.category))).sort();
}

export async function getPublishedCount(): Promise<number> {
  const all = await getPublishedListings();
  return all.length;
}

export function getDemoStatusCounts(): Record<ListingStatusValue, number> {
  return demoListings.reduce(
    (acc, item) => {
      acc[item.status] += 1;
      return acc;
    },
    { DRAFT: 0, PUBLISHED: 0, RESERVED: 0, SOLD: 0 } as Record<ListingStatusValue, number>,
  );
}
