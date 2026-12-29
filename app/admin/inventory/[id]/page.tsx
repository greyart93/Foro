import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { ListingForm } from "@/components/admin/listing-form";
import { toListingDTO } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  await requireAdmin("/admin/inventory");
  const row = await prisma.listing.findUnique({ where: { id }, select: { title: true } }).catch(() => null);
  return { title: row ? `Edit ${row.title}` : "Edit listing" };
}

export default async function EditListingPage({ params }: PageProps) {
  await requireAdmin("/admin/inventory");
  const { id } = await params;
  const row = await prisma.listing.findUnique({ where: { id } });
  if (!row) notFound();
  const listing = toListingDTO(row);

  return (
    <div className="flex flex-col gap-7">
      <header>
        <Link href="/admin/inventory" className="inline-flex items-center gap-1.5 text-xs text-fog transition hover:text-accent">
          <ArrowLeft className="size-3.5" /> Back to inventory
        </Link>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="eyebrow">Edit listing</span>
            <h1 className="mt-4 text-5xl leading-[0.9] font-semibold tracking-[-0.055em] md:text-6xl">{listing.title}</h1>
          </div>
          {listing.status !== "DRAFT" ? (
            <Link
              href={`/inventory/${listing.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover-line"
            >
              View on store <ExternalLink className="size-3.5" />
            </Link>
          ) : null}
        </div>
      </header>
      <ListingForm initial={listing} />
    </div>
  );
}
