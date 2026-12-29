"use server";

import { revalidatePath } from "next/cache";
import { isDatabaseConfigured } from "@/lib/config";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { generateOrderNumber } from "@/lib/utils";
import { orderSchema, type OrderInput } from "@/lib/validations";

export type OrderResult = { ok: true; number: string } | { ok: false; error: string };

export async function createOrder(input: OrderInput): Promise<OrderResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Sign in with Google to continue." };
  if (!isDatabaseConfigured()) {
    return { ok: false, error: "The database is not connected yet. Add DATABASE_URL and run the seed." };
  }

  const parsed = orderSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check your details and try again." };
  }
  const data = parsed.data;

  try {
    const listing = await prisma.listing.findUnique({ where: { id: data.listingId } });
    if (!listing || listing.status !== "PUBLISHED") {
      return { ok: false, error: "This item is no longer available." };
    }
    if (data.intent === "buy" && listing.stock < 1) {
      return { ok: false, error: "This item just sold out." };
    }

    const isBuy = data.intent === "buy";
    const amount = isBuy ? listing.price : 0;

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          number: generateOrderNumber(),
          userId: session.user.id,
          listingId: listing.id,
          amount,
          status: "PENDING",
          customerName: data.customerName,
          email: data.email,
          phone: data.phone,
          address: data.address,
          city: data.city,
          postalCode: data.postalCode,
          note: data.note?.trim() ? data.note.trim() : null,
        },
      });

      if (isBuy) {
        if (listing.stock <= 1) {
          await tx.listing.update({ where: { id: listing.id }, data: { stock: 0, status: "RESERVED" } });
        } else {
          await tx.listing.update({ where: { id: listing.id }, data: { stock: { decrement: 1 } } });
        }
      }

      return created;
    });

    revalidatePath("/");
    revalidatePath("/inventory");
    revalidatePath(`/inventory/${listing.slug}`);
    revalidatePath("/account");
    revalidatePath("/admin");
    revalidatePath("/admin/inventory");
    revalidatePath("/admin/orders");

    return { ok: true, number: order.number };
  } catch (error) {
    console.error("[orders] createOrder failed:", error);
    return { ok: false, error: "Could not place the order. Please try again." };
  }
}
