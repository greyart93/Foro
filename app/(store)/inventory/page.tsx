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
    <div className="relative overflow-hidden pt-28 pb-24 md:pt-36 md:pb-32">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[34rem] w-[64rem] -translate-x-1/2 rounded-full bg-grape/25 blur-[150px]" />

      <div className="container-x relative">
        <Reveal className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <span className="eyebrow">The floor</span>
            <h1 className="mt-5 text-[clamp(3.2rem,8vw,7.5rem)] leading-[0.86] font-semibold tracking-[-0.06em]">
              Every machine, <span className="text-gradient">one roof.</span>
            </h1>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-fog md:pb-2">
            Filter by type, category or budget. Each listing comes with a 12-month Aurelia warranty.
          </p>
        </Reveal>

        <Reveal delay={0.08} className="mt-12">
          <InventoryFilter query={query} categories={categories} />
        </Reveal>

        <div className="mt-8 flex items-center justify-between gap-4 border-b border-line pb-5 text-sm text-fog">
          <span aria-live="polite">
            Showing <span className="font-semibold text-fg">{listings.length}</span>{" "}
            {listings.length === 1 ? "result" : "results"}
            {query.q ? (
              <>
                {" "}
                for <span className="font-semibold text-accent">“{query.q}”</span>
              </>
            ) : null}
          </span>
          <span className="hidden tracking-[0.2em] uppercase sm:inline">Updated daily</span>
        </div>

        {listings.length > 0 ? (
          <div className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing, index) => (
              <Reveal key={listing.id} delay={(index % 3) * 0.06}>
                <ProductCard listing={listing} priority={index < 3} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-center justify-center rounded-[2rem] bg-cream px-6 py-20 text-center text-ink">
            <span className="flex size-14 items-center justify-center rounded-full bg-ink text-gold">
              <SearchX className="size-6" />
            </span>
            <h2 className="mt-5 text-3xl font-semibold tracking-[-0.035em]">Nothing matches that yet</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/65">
              Try a wider price range, a different type, or clear the filters. New stock lands every week.
            </p>
            <Link
              href="/inventory"
              className={`${buttonVariants({ variant: "secondary" })} mt-6 border-ink/20 bg-transparent text-ink hover:border-ink/60 hover:bg-ink/5`}
            >
              Clear all filters
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
