import type { Metadata } from "next";
import Link from "next/link";
import { SearchX } from "lucide-react";
import { InventoryFilter } from "@/components/site/inventory-filter";
import { Reveal } from "@/components/site/motion";
import { ProductCard } from "@/components/site/product-card";
import { buttonVariants } from "@/components/ui/button";
import { getCategories, getPublishedListings } from "@/lib/catalog";
import { getPriceRange, parseInventoryParams, type SearchParamsRecord } from "@/lib/inventory";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Inventory",
  description: "Browse every car, motorcycle and part in the Aurelia Motorworks inventory.",
};

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParamsRecord>;
}) {
  const params = await searchParams;
  const query = parseInventoryParams(params);
  const range = getPriceRange(query.price);

  const [listings, categories] = await Promise.all([
    getPublishedListings({
      type: query.type,
      category: query.category === "all" ? undefined : query.category,
      q: query.q || undefined,
      sort: query.sort,
      minPrice: range?.min,
      maxPrice: range?.max,
    }),
    getCategories(),
  ]);

  return (
    <div className="relative overflow-hidden pt-20 pb-16 md:pt-24 md:pb-20">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[46rem] bg-[radial-gradient(55%_60%_at_50%_0%,rgba(255,255,255,0.08),transparent_72%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[46rem] dotted-grid opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />

      <div className="container-x relative">
        <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">Inventory</h1>

        <Reveal className="mt-4">
          <InventoryFilter query={query} categories={categories} />
        </Reveal>

        <div className="mt-4 flex items-center justify-between gap-4 border-b border-line pb-3 text-sm text-fog">
          <span aria-live="polite">
            Showing <span className="font-semibold text-fg">{listings.length}</span>{" "}
            {listings.length === 1 ? "result" : "results"}
            {query.q ? (
              <>
                {" "}
                for <span className="font-semibold text-fg">“{query.q}”</span>
              </>
            ) : null}
          </span>
          <span className="hidden tracking-[0.2em] uppercase sm:inline">Updated daily</span>
        </div>

        {listings.length > 0 ? (
          <div className="mt-6 grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing, index) => (
              <Reveal key={listing.id} delay={(index % 3) * 0.06}>
                <ProductCard listing={listing} priority={index < 3} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-2 px-6 py-16 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-ghost text-fg">
              <SearchX className="size-6" />
            </span>
            <h2 className="mt-5 text-3xl font-semibold tracking-[-0.035em]">Nothing matches that yet</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-fog">
              Try a wider price range, a different type, or clear the filters. New stock lands every week.
            </p>
            <Link href="/inventory" className={`${buttonVariants({ variant: "secondary" })} mt-6`}>
              Clear all filters
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
