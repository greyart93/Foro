import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ListingForm } from "@/components/admin/listing-form";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Add listing" };

export default async function NewListingPage() {
  await requireAdmin("/admin/inventory/new");
  return (
    <div className="flex flex-col gap-7">
      <header>
        <Link href="/admin/inventory" className="inline-flex items-center gap-1.5 text-xs text-fog transition hover:text-accent">
          <ArrowLeft className="size-3.5" /> Back to inventory
        </Link>
        <span className="eyebrow mt-5">New listing</span>
        <h1 className="mt-4 text-5xl leading-[0.9] font-semibold tracking-[-0.055em] md:text-6xl">Add a machine</h1>
        <p className="mt-2 max-w-xl text-sm text-fog">
          Fill in what you know. Save it as a draft while you take photos, then publish when it is ready.
        </p>
      </header>
      <ListingForm />
    </div>
  );
}
