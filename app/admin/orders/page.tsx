import type { Metadata } from "next";
import { OrdersTable } from "@/components/admin/orders-table";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import type { OrderDTO, OrderStatusValue } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Orders" };

export default async function AdminOrdersPage() {
  await requireAdmin("/admin/orders");
  const rows = await prisma.order
    .findMany({
      include: { listing: { select: { title: true, slug: true, images: true } } },
      orderBy: { createdAt: "desc" },
    })
    .catch((error) => {
      console.error("[admin] could not load orders:", error);
      return [];
    });

  const orders: OrderDTO[] = rows.map((row) => ({
    id: row.id,
    number: row.number,
    userId: row.userId,
    listingId: row.listingId,
    listingTitle: row.listing.title,
    listingSlug: row.listing.slug,
    listingImage: row.listing.images[0],
    amount: row.amount,
    status: row.status as OrderStatusValue,
    customerName: row.customerName,
    email: row.email,
    phone: row.phone,
    address: row.address,
    city: row.city,
    postalCode: row.postalCode,
    note: row.note,
    createdAt: row.createdAt.toISOString(),
  }));

  return (
    <div className="flex flex-col gap-7">
      <header className="border-b border-line pb-7">
        <span className="eyebrow">Requests</span>
        <h1 className="mt-4 text-5xl leading-[0.9] font-semibold tracking-[-0.055em] md:text-6xl">Orders</h1>
        <p className="mt-2 max-w-xl text-sm text-fog">
          Reservations and viewing bookings. Move each one along as you confirm stock, arrange payment and hand over
          the keys.
        </p>
      </header>

      <OrdersTable orders={orders} />
    </div>
  );
}
