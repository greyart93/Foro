"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteListing, setListingStatus } from "@/app/actions/admin";
import { SmartImage } from "@/components/site/smart-image";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { STATUS_LABEL, TYPE_LABEL, cn, formatPrice } from "@/lib/utils";
import type { ListingDTO, ListingStatusValue } from "@/lib/types";

const STATUSES: ListingStatusValue[] = ["DRAFT", "PUBLISHED", "RESERVED", "SOLD"];

const STATUS_VARIANT: Record<ListingStatusValue, "success" | "muted" | "warn" | "default"> = {
  PUBLISHED: "success",
  DRAFT: "muted",
  RESERVED: "warn",
  SOLD: "default",
};

export function ListingTable({ listings }: { listings: ListingDTO[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function changeStatus(id: string, status: ListingStatusValue) {
    setError(null);
    setBusyId(id);
    startTransition(async () => {
      const res = await setListingStatus(id, status);
      if (!res.ok) setError(res.error);
      setBusyId(null);
      router.refresh();
    });
  }

  function remove(listing: ListingDTO) {
    if (!window.confirm(`Delete "${listing.title}"? This cannot be undone.`)) return;
    setError(null);
    setBusyId(listing.id);
    startTransition(async () => {
      const res = await deleteListing(listing.id);
      if (!res.ok) setError(res.error);
      setBusyId(null);
      router.refresh();
    });
  }

  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-4xl border border-dashed border-line-2 bg-panel/50 px-6 py-16 text-center">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">The floor is empty</h2>
        <p className="mt-2 max-w-md text-sm text-fog">
          Add your first car, motorcycle or part. You can keep it as a draft until the photos are ready.
        </p>
        <Link href="/admin/inventory/new" className={cn(buttonVariants({ size: "default" }), "mt-6")}>
          <Plus className="size-4" /> Add listing
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {error ? (
        <div className="rounded-2xl border border-red-400/25 bg-red-400/10 px-4 py-3 text-sm text-red-200 light:border-red-700/30 light:bg-red-500/10 light:text-red-700">{error}</div>
      ) : null}

      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-4xl border border-line bg-panel/70 md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-[10px] tracking-[0.18em] text-fog uppercase">
              <th className="px-6 py-4 font-semibold">Machine</th>
              <th className="px-4 py-4 font-semibold">Type</th>
              <th className="px-4 py-4 font-semibold">Price</th>
              <th className="px-4 py-4 font-semibold">Stock</th>
              <th className="px-4 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {listings.map((listing) => {
              const busy = pending && busyId === listing.id;
              return (
                <tr key={listing.id} className="border-b border-line/70 transition last:border-0 hover:bg-ghost">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3.5">
                      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-panel-2">
                        {listing.images[0] ? (
                          <SmartImage src={listing.images[0]} alt="" sizes="80px" className="object-cover" />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-semibold">{listing.title}</span>
                          {listing.featured ? <Badge variant="gold">Featured</Badge> : null}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-fog">/{listing.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-xs text-fog">{TYPE_LABEL[listing.type]}</td>
                  <td className="px-4 py-4 font-semibold text-accent tabular-nums">{formatPrice(listing.price)}</td>
                  <td className="px-4 py-4 tabular-nums">{listing.stock}</td>
                  <td className="px-4 py-4">
                    <Select
                      value={listing.status}
                      onValueChange={(value) => changeStatus(listing.id, value as ListingStatusValue)}
                      disabled={busy}
                    >
                      <SelectTrigger className="h-9 w-36 rounded-full text-xs" aria-label={`Status for ${listing.title}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {STATUS_LABEL[status]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {busy ? <Loader2 className="size-4 animate-spin text-accent" /> : null}
                      <Link
                        href={`/admin/inventory/${listing.id}`}
                        className="flex size-9 items-center justify-center rounded-full border border-line-2 text-fg/80 transition hover:border-gold/60 hover:text-accent"
                        aria-label={`Edit ${listing.title}`}
                      >
                        <Pencil className="size-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(listing)}
                        disabled={busy}
                        className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-line-2 text-fg/70 transition hover:border-red-400/60 hover:text-red-300 disabled:opacity-50 light:hover:text-red-700"
                        aria-label={`Delete ${listing.title}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {listings.map((listing) => {
          const busy = pending && busyId === listing.id;
          return (
            <div key={listing.id} className="rounded-4xl border border-line bg-panel/70 p-4">
              <div className="flex items-start gap-3">
                <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-2xl bg-panel-2">
                  {listing.images[0] ? <SmartImage src={listing.images[0]} alt="" sizes="96px" className="object-cover" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{listing.title}</div>
                  <div className="mt-0.5 text-xs text-fog">
                    {TYPE_LABEL[listing.type]} · {formatPrice(listing.price)} · stock {listing.stock}
                  </div>
                  <div className="mt-2">
                    <Badge variant={STATUS_VARIANT[listing.status as ListingStatusValue]}>
                      {STATUS_LABEL[listing.status as ListingStatusValue]}
                    </Badge>
                  </div>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <Select
                  value={listing.status}
                  onValueChange={(value) => changeStatus(listing.id, value as ListingStatusValue)}
                  disabled={busy}
                >
                  <SelectTrigger className="h-10 flex-1 rounded-full text-xs" aria-label={`Status for ${listing.title}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {STATUS_LABEL[status]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Link
                  href={`/admin/inventory/${listing.id}`}
                  className="flex size-10 items-center justify-center rounded-full border border-line-2 text-fg/80 transition hover:border-gold/60 hover:text-accent"
                  aria-label={`Edit ${listing.title}`}
                >
                  <Pencil className="size-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => remove(listing)}
                  disabled={busy}
                  className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-line-2 text-fg/70 transition hover:border-red-400/60 hover:text-red-300 disabled:opacity-50 light:hover:text-red-700"
                  aria-label={`Delete ${listing.title}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
