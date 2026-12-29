"use server";

import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";
import { isDatabaseConfigured } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { getSession, isAdminUser } from "@/lib/session";
import { listingSchema, type ListingInput } from "@/lib/validations";
import type { ListingStatusValue, OrderStatusValue } from "@/lib/types";

export type ActionResult<T = undefined> = { ok: true; data?: T } | { ok: false; error: string };

async function assertAdmin(): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!isDatabaseConfigured()) {
    return { ok: false, error: "Database is not configured. Add DATABASE_URL to .env." };
  }
  const session = await getSession();
  if (!session) return { ok: false, error: "You must sign in first." };
  if (!isAdminUser(session.user)) return { ok: false, error: "Your account is not an admin." };
  return { ok: true };
}

function revalidateStore() {
  revalidatePath("/");
  revalidatePath("/inventory");
  revalidatePath("/admin");
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/orders");
}

export async function saveListing(input: ListingInput): Promise<ActionResult<{ id: string; slug: string }>> {
  const guard = await assertAdmin();
  if (!guard.ok) return guard;

  const parsed = listingSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: `${issue?.path.join(".") || "Form"}: ${issue?.message ?? "Invalid value"}` };
  }
  const { id, ...values } = parsed.data;

  const data = {
    slug: values.slug,
    type: values.type,
    category: values.category,
    title: values.title,
    tagline: values.tagline,
    brand: values.brand,
    model: values.model,
    year: values.year,
    price: values.price,
    compareAtPrice: values.compareAtPrice,
    mileage: values.mileage,
    condition: values.condition,
    fuel: values.fuel,
    transmission: values.transmission,
    engine: values.engine,
    power: values.power,
    torque: values.torque,
    zeroToSixty: values.zeroToSixty,
    topSpeed: values.topSpeed,
    color: values.color,
    colorHex: values.colorHex,
    stock: values.stock,
    status: values.status,
    featured: values.featured,
    description: values.description,
    highlights: values.highlights,
    features: values.features,
    images: values.images,
    spinFrames: values.spinFrames,
    hotspots: values.hotspots as unknown as Prisma.InputJsonValue,
  };

  try {
    const row = id
      ? await prisma.listing.update({ where: { id }, data })
      : await prisma.listing.create({ data });
    revalidateStore();
    return { ok: true, data: { id: row.id, slug: row.slug } };
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "P2002") return { ok: false, error: "That slug is already used by another listing." };
    if (code === "P2025") return { ok: false, error: "Listing not found. It may have been deleted." };
    console.error("[admin] saveListing failed:", error);
    return { ok: false, error: "Could not save the listing. Check the database connection." };
  }
}

export async function deleteListing(id: string): Promise<ActionResult> {
  const guard = await assertAdmin();
  if (!guard.ok) return guard;
  try {
    const orders = await prisma.order.count({ where: { listingId: id } });
    if (orders > 0) {
      return { ok: false, error: "This listing has orders. Set it to Draft or Sold instead of deleting." };
    }
    await prisma.listing.delete({ where: { id } });
    revalidateStore();
    return { ok: true };
  } catch (error) {
    console.error("[admin] deleteListing failed:", error);
    return { ok: false, error: "Could not delete the listing." };
  }
}

export async function setListingStatus(id: string, status: ListingStatusValue): Promise<ActionResult> {
  const guard = await assertAdmin();
  if (!guard.ok) return guard;
  try {
    const data: Prisma.ListingUpdateInput = { status };
    if (status === "PUBLISHED") {
      const current = await prisma.listing.findUnique({ where: { id }, select: { stock: true } });
      if (current && current.stock < 1) data.stock = 1;
    }
    await prisma.listing.update({ where: { id }, data });
    revalidateStore();
    return { ok: true };
  } catch (error) {
    console.error("[admin] setListingStatus failed:", error);
    return { ok: false, error: "Could not update the status." };
  }
}

export async function updateOrderStatus(id: string, status: OrderStatusValue): Promise<ActionResult> {
  const guard = await assertAdmin();
  if (!guard.ok) return guard;
  try {
    await prisma.order.update({ where: { id }, data: { status } });
    revalidateStore();
    revalidatePath("/account");
    return { ok: true };
  } catch (error) {
    console.error("[admin] updateOrderStatus failed:", error);
    return { ok: false, error: "Could not update the order." };
  }
}
