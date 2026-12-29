import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ListingTable } from "@/components/admin/listing-table";
import { buttonVariants } from "@/components/ui/button";
import { toListingDTO } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Inventory" };

export default async function AdminInventoryPage() {
  await requireAdmin("/admin/inventory");
  const rows = await prisma.listing.findMany({ orderBy: { updatedAt: "desc" } });
  const listings = rows.map(toListingDTO);

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-col justify-between gap-5 border-b border-line pb-7 md:flex-row md:items-end">
        <div>
          <span className="eyebrow">Manage</span>
          <h1 className="mt-4 text-5xl leading-[0.9] font-semibold tracking-[-0.055em] md:text-6xl">Inventory</h1>
          <p className="mt-2 max-w-xl text-sm text-fog">
            {listings.length} {listings.length === 1 ? "listing" : "listings"} in total. Publish, pause or edit any
            machine. Changes appear on the storefront right away.
          </p>
        </div>
        <Link href="/admin/inventory/new" className={cn(buttonVariants({ size: "default" }), "h-11 self-start md:self-auto")}>
          <Plus className="size-4" /> Add listing
        </Link>
      </header>

      <ListingTable listings={listings} />
    </div>
  );
}
