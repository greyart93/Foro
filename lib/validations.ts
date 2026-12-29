import { z } from "zod";

const optionalText = (max: number) =>
  z
    .string()
    .max(max)
    .optional()
    .transform((value) => (value && value.trim().length > 0 ? value.trim() : null));

const optionalInt = (min: number, max: number) =>
  z
    .union([z.number(), z.null(), z.undefined()])
    .transform((value) => {
      if (value === null || value === undefined || Number.isNaN(value)) return null;
      return Math.round(value);
    })
    .refine((value) => value === null || (value >= min && value <= max), "Value is out of range");

export const hotspotSchema = z.object({
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  label: z.string().min(1).max(80),
  detail: z.string().max(400).default(""),
});

export const listingSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2, "Title is too short").max(120),
  slug: z
    .string()
    .min(2, "Slug is too short")
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes only"),
  type: z.enum(["CAR", "BIKE", "PART"]),
  category: z.string().min(1, "Category is required").max(60),
  tagline: z.string().max(160).default(""),
  brand: z.string().max(60).default(""),
  model: z.string().max(60).default(""),
  year: optionalInt(1900, 2100),
  price: z.number().min(0, "Price must be zero or more").max(100_000_000),
  compareAtPrice: optionalInt(0, 100_000_000),
  mileage: optionalInt(0, 2_000_000),
  condition: z.string().max(40).default("New"),
  fuel: optionalText(40),
  transmission: optionalText(60),
  engine: optionalText(100),
  power: optionalText(40),
  torque: optionalText(40),
  zeroToSixty: optionalText(40),
  topSpeed: optionalText(40),
  color: optionalText(60),
  colorHex: optionalText(9),
  stock: z.number().int().min(0).max(999),
  status: z.enum(["DRAFT", "PUBLISHED", "RESERVED", "SOLD"]),
  featured: z.boolean(),
  description: z.string().min(10, "Description is too short").max(6000),
  highlights: z.array(z.string().max(160)).max(12).default([]),
  features: z.array(z.string().max(160)).max(24).default([]),
  images: z.array(z.string().min(1).max(600)).min(1, "Add at least one image").max(12),
  spinFrames: z.array(z.string().min(1).max(600)).max(48).default([]),
  hotspots: z.array(hotspotSchema).max(10).default([]),
});

export type ListingInput = z.input<typeof listingSchema>;
export type ListingValues = z.output<typeof listingSchema>;

export const orderSchema = z.object({
  listingId: z.string().min(1),
  intent: z.enum(["buy", "viewing"]),
  customerName: z.string().min(2, "Enter your full name").max(100),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(6, "Enter a phone number").max(30),
  address: z.string().min(5, "Enter your street address").max(200),
  city: z.string().min(2, "Enter your city").max(80),
  postalCode: z.string().min(2, "Enter your postal code").max(20),
  note: z.string().max(600).optional(),
});

export type OrderInput = z.input<typeof orderSchema>;
