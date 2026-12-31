import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SmartImage } from "@/components/site/smart-image";
import { Badge } from "@/components/ui/badge";
import { TYPE_LABEL, cn, formatMiles, formatPrice } from "@/lib/utils";
import type { ListingDTO } from "@/lib/types";

export function ProductCard({
  listing,
  className,
  priority = false,
  tone = "dark",
}: {
  listing: ListingDTO;
  className?: string;
  priority?: boolean;
  tone?: "dark" | "light";
}) {
  const light = tone === "light";
  const image = listing.images[0] ?? "/products/vanta-gt.png";
  const meta =
    listing.type === "PART"
      ? listing.category
      : [listing.year, listing.power].filter(Boolean).join(" · ") || listing.condition;

  if (light) {
    return (
      <Link
        href={`/inventory/${listing.slug}`}
        className={cn("group relative flex flex-col focus-visible:outline-none", className)}
        aria-label={`${listing.title} — ${formatPrice(listing.price)}`}
      >
        <div className="relative aspect-[4/3] overflow-hidden border border-ink/10 bg-cream-2">
          <SmartImage
            src={image}
            alt={listing.title}
            sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
            priority={priority}
            className="object-cover transition duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />

          <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
            <span className="border border-ink/15 bg-cream px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-ink uppercase">
              {TYPE_LABEL[listing.type]}
            </span>
            {listing.status === "RESERVED" ? (
              <span className="bg-plum px-2.5 py-1 text-[10px] font-semibold tracking-[0.16em] text-cream uppercase">
                Reserved
              </span>
            ) : null}
          </div>

          <span className="absolute right-3.5 bottom-3.5 flex size-10 translate-y-2 items-center justify-center bg-ink text-cream opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight className="size-4" />
          </span>
        </div>

        <div className="mt-4 flex items-start justify-between gap-4 border-t border-ink/20 pt-4">
          <div className="min-w-0">
            <div className="text-[10px] font-semibold tracking-[0.22em] text-ink/50 uppercase">
              {light ? meta : listing.category}
            </div>
            <h3 className="mt-1.5 truncate text-2xl font-semibold tracking-[-0.035em] text-ink transition-colors duration-300 group-hover:text-plum">
              {listing.title}
            </h3>
            <p className="mt-1 line-clamp-1 text-sm text-ink/55">{listing.tagline}</p>
          </div>
          <div className="shrink-0 text-right">
            <div className="text-lg font-semibold tracking-[-0.02em] text-ink tabular-nums">
              {formatPrice(listing.price)}
            </div>
            {listing.compareAtPrice ? (
              <div className="text-xs text-ink/45 line-through tabular-nums">{formatPrice(listing.compareAtPrice)}</div>
            ) : listing.mileage ? (
              <div className="mt-0.5 text-[11px] text-ink/50">{formatMiles(listing.mileage)}</div>
            ) : null}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/inventory/${listing.slug}`}
      className={cn("group relative flex flex-col focus-visible:outline-none", className)}
      aria-label={`${listing.title} — ${formatPrice(listing.price)}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-panel-2">
        <SmartImage
          src={image}
          alt={listing.title}
          sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          className="object-cover transition duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent opacity-80 transition group-hover:opacity-100" />

        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          <Badge variant="gold" className="border-white/15 bg-black/60 text-white backdrop-blur">
            {TYPE_LABEL[listing.type]}
          </Badge>
          {listing.status === "RESERVED" ? (
            <Badge variant="warn" className="border-amber-400/30 bg-ink/60 text-amber-200 backdrop-blur">
              Reserved
            </Badge>
          ) : listing.condition !== "New" ? (
            <Badge variant="violet" className="border-[#8b6bff]/30 bg-ink/60 text-[#d9c9ff] backdrop-blur">
              {listing.condition}
            </Badge>
          ) : null}
        </div>

        <div className="absolute right-4 bottom-4 flex size-10 translate-y-2 items-center justify-center rounded-lg bg-cream text-ink opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="size-4" />
        </div>

        <div className="absolute bottom-5 left-5 text-[10px] font-semibold tracking-[0.22em] text-white/80 uppercase">
          {meta}
        </div>
      </div>

      <div className="mt-4 flex items-start justify-between gap-4 border-t border-line pt-4">
        <div className="min-w-0">
          <div className="text-[10px] font-semibold tracking-[0.22em] text-fog uppercase">{listing.category}</div>
          <h3 className="mt-1.5 truncate text-2xl font-semibold tracking-[-0.035em] transition-colors duration-300 group-hover:text-fog">
            {listing.title}
          </h3>
          <p className="mt-1 line-clamp-1 text-sm text-fog">{listing.tagline}</p>
        </div>
        <div className="shrink-0 text-right">
          <div className="text-lg font-semibold tracking-[-0.02em] tabular-nums">{formatPrice(listing.price)}</div>
          {listing.compareAtPrice ? (
            <div className="text-xs text-fog line-through tabular-nums">{formatPrice(listing.compareAtPrice)}</div>
          ) : listing.mileage ? (
            <div className="mt-0.5 text-[11px] text-fog">{formatMiles(listing.mileage)}</div>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
