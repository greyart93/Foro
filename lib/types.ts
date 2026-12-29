export type ListingTypeValue = "CAR" | "BIKE" | "PART";
export type ListingStatusValue = "DRAFT" | "PUBLISHED" | "RESERVED" | "SOLD";
export type OrderStatusValue = "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export interface Hotspot {
  x: number;
  y: number;
  label: string;
  detail: string;
}

export interface ListingDTO {
  id: string;
  slug: string;
  type: ListingTypeValue;
  category: string;
  title: string;
  tagline: string;
  brand: string;
  model: string;
  year: number | null;
  price: number;
  compareAtPrice: number | null;
  mileage: number | null;
  condition: string;
  fuel: string | null;
  transmission: string | null;
  engine: string | null;
  power: string | null;
  torque: string | null;
  zeroToSixty: string | null;
  topSpeed: string | null;
  color: string | null;
  colorHex: string | null;
  stock: number;
  status: ListingStatusValue;
  featured: boolean;
  description: string;
  highlights: string[];
  features: string[];
  images: string[];
  spinFrames: string[];
  hotspots: Hotspot[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderDTO {
  id: string;
  number: string;
  userId: string;
  listingId: string;
  listingTitle?: string;
  listingSlug?: string;
  listingImage?: string;
  amount: number;
  status: OrderStatusValue;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  note: string | null;
  createdAt: string;
}
