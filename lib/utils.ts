import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ListingStatusValue, ListingTypeValue, OrderStatusValue } from "@/lib/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function formatPrice(value: number, opts: { compact?: boolean } = {}) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    notation: opts.compact ? "compact" : "standard",
  }).format(value);
}

export function formatMiles(value?: number | null) {
  if (value === null || value === undefined) return "—";
  return `${new Intl.NumberFormat("en-US").format(value)} mi`;
}

export function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(
    new Date(value),
  );
}

export function formatDateTime(value: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function monthlyEstimate(price: number) {
  const rate = 0.069 / 12;
  const months = 60;
  return Math.round((price * rate) / (1 - Math.pow(1 + rate, -months)));
}

export const TYPE_LABEL: Record<ListingTypeValue, string> = {
  CAR: "Car",
  BIKE: "Motorcycle",
  PART: "Part",
};

export const STATUS_LABEL: Record<ListingStatusValue, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Live",
  RESERVED: "Reserved",
  SOLD: "Sold",
};

export const ORDER_STATUS_LABEL: Record<OrderStatusValue, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export function generateOrderNumber() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `AUR-${code}`;
}
