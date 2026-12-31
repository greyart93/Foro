import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ShieldCheck,
  Truck,
  RotateCcw,
} from "lucide-react";
import { BuyDialog } from "@/components/site/buy-dialog";
import { Reveal } from "@/components/site/motion";
import { ProductCard } from "@/components/site/product-card";
import { ProductViewer } from "@/components/site/product-viewer";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getListingBySlug, getRelatedListings } from "@/lib/catalog";
import { isDatabaseConfigured, isGoogleAuthConfigured } from "@/lib/config";
import { TYPE_LABEL, cn, formatMiles, formatPrice, monthlyEstimate } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) return { title: "Not found" };
  return {
    title: `${listing.title} — ${listing.category}`,
    description: listing.tagline || listing.description.slice(0, 150),
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing || listing.status === "DRAFT") notFound();

  const related = await getRelatedListings(listing, 3);
  const authReady = isGoogleAuthConfigured() && isDatabaseConfigured();
  const isPart = listing.type === "PART";
  const soldOut = listing.stock < 1 || listing.status === "SOLD";
  const reserved = listing.status === "RESERVED";
  const unavailable = soldOut || reserved;

  const quickSpecs = [
    { label: isPart ? "Built for" : "Engine", value: listing.engine ?? listing.category },
    { label: "Power", value: listing.power },
    { label: "Torque", value: listing.torque },
    { label: isPart ? "Category" : "0–60 mph", value: isPart ? listing.category : listing.zeroToSixty },
    { label: isPart ? "Stock" : "Top speed", value: isPart ? `${listing.stock} available` : listing.topSpeed },
    {
      label: isPart ? "Condition" : "Mileage",
      value: isPart ? listing.condition : listing.mileage !== null ? formatMiles(listing.mileage) : null,
    },
  ].filter((spec) => Boolean(spec.value));

  const fullSpecs = [
    { label: "Type", value: TYPE_LABEL[listing.type] },
    { label: "Category", value: listing.category },
    { label: "Brand", value: listing.brand },
    { label: "Model", value: listing.model },
    { label: "Year", value: listing.year ? String(listing.year) : null },
    { label: "Condition", value: listing.condition },
    { label: "Fuel", value: listing.fuel },
    { label: "Transmission", value: listing.transmission },
    { label: "Engine / motor", value: listing.engine },
    { label: "Power", value: listing.power },
    { label: "Torque", value: listing.torque },
    { label: "0–60 mph", value: listing.zeroToSixty },
    { label: "Top speed", value: listing.topSpeed },
    { label: "Mileage", value: listing.mileage !== null ? formatMiles(listing.mileage) : null },
    { label: "Colour", value: listing.color },
    { label: "Reference", value: listing.slug.toUpperCase() },
  ].filter((spec) => Boolean(spec.value));

  return (
    <div className="relative overflow-hidden pt-28 pb-24 md:pt-32 md:pb-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[44rem] bg-[radial-gradient(55%_60%_at_50%_0%,rgba(255,255,255,0.07),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[44rem] dotted-grid opacity-[0.35] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />

      <div className="container-x relative">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-fog">
          <Link href="/inventory" className="hover-line inline-flex items-center gap-1.5 transition hover:text-fg">
            <ArrowLeft className="size-3.5" /> Inventory
          </Link>
          <span className="opacity-35">/</span>
          <Link href={`/inventory?type=${listing.type}`} className="hover-line transition hover:text-fg">
            {TYPE_LABEL[listing.type]}s
          </Link>
          <span className="opacity-35">/</span>
          <span className="text-fg/80">{listing.title}</span>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.06fr_0.94fr] lg:gap-14">
          {/* Viewer */}
          <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
            <Reveal y={20}>
              <ProductViewer listing={listing} />
            </Reveal>

            {listing.highlights.length > 0 ? (
              <Reveal delay={0.1} className="mt-10">
                <div className="text-[10px] font-semibold tracking-[0.24em] text-fog uppercase">Highlights</div>
                <ul className="mt-4 border-t border-line">
                  {listing.highlights.map((highlight, index) => (
                    <li key={highlight} className="flex items-start gap-4 border-b border-line py-4">
                      <span className="mt-0.5 text-[11px] font-semibold text-fog tabular-nums">0{index + 1}</span>
                      <span className="text-sm leading-relaxed text-fg/85">{highlight}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ) : null}
          </div>

          {/* Details */}
          <div className="min-w-0">
            <Reveal y={20}>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="gold">{TYPE_LABEL[listing.type]}</Badge>
                <Badge variant="violet">{listing.category}</Badge>
                {reserved ? <Badge variant="warn">Reserved</Badge> : null}
                {soldOut ? <Badge variant="danger">Sold</Badge> : null}
                {!unavailable && listing.featured ? <Badge variant="success">Spotlight pick</Badge> : null}
              </div>

              <h1 className="mt-5 text-[clamp(2.8rem,5.2vw,4.75rem)] leading-[0.9] font-semibold tracking-[-0.055em]">
                {listing.title}
              </h1>
              <p className="mt-4 text-lg text-fog">{listing.tagline}</p>

              <div className="mt-8 flex flex-wrap items-end gap-x-4 gap-y-2 border-t border-line pt-6">
                <span className="text-4xl font-semibold tracking-[-0.04em] text-fg tabular-nums">
                  {formatPrice(listing.price)}
                </span>
                {listing.compareAtPrice ? (
                  <span className="pb-1 text-lg text-fog line-through tabular-nums">
                    {formatPrice(listing.compareAtPrice)}
                  </span>
                ) : null}
                {listing.compareAtPrice ? (
                  <Badge variant="success" className="mb-1.5">
                    Save {formatPrice(listing.compareAtPrice - listing.price)}
                  </Badge>
                ) : null}
              </div>
              {listing.price >= 5000 ? (
                <p className="mt-2 text-xs text-fog">
                  Or from {formatPrice(monthlyEstimate(listing.price))}/mo over 60 months at 6.9% APR. Subject to
                  approval.
                </p>
              ) : null}

              <p className="mt-6 leading-relaxed text-fg/80">{listing.description}</p>

              {quickSpecs.length > 0 ? (
                <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-7 sm:grid-cols-3">
                  {quickSpecs.map((spec) => (
                    <div key={spec.label}>
                      <dt className="text-[10px] font-semibold tracking-[0.18em] text-fog uppercase">{spec.label}</dt>
                      <dd className="mt-1.5 text-sm font-semibold text-fg">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}

              {listing.color ? (
                <div className="mt-7 flex items-center gap-3 text-sm">
                  <span
                    className="size-6 rounded-full border border-line-2 shadow-[0_0_0_3px_rgba(255,255,255,0.06)]"
                    style={{ backgroundColor: listing.colorHex ?? "#888888" }}
                    aria-hidden
                  />
                  <span className="text-fog">
                    Finish: <span className="font-semibold text-fg">{listing.color}</span>
                  </span>
                </div>
              ) : null}

              <div className="mt-8 flex flex-col gap-3">
                <BuyDialog
                  listing={listing}
                  intent="buy"
                  authReady={authReady}
                  trigger={
                    <Button size="lg" className="w-full" disabled={unavailable}>
                      {soldOut
                        ? "Sold — find another"
                        : reserved
                          ? "Reserved — join the waitlist"
                          : isPart
                            ? `Order the ${listing.title}`
                            : `Reserve the ${listing.title}`}
                      <ArrowUpRight className="size-4" />
                    </Button>
                  }
                />
                <BuyDialog
                  listing={listing}
                  intent="viewing"
                  authReady={authReady}
                  trigger={
                    <Button variant="secondary" size="lg" className="w-full" disabled={soldOut}>
                      Book a viewing
                    </Button>
                  }
                />
              </div>

              <div className="mt-6 grid gap-3 text-xs text-fog sm:grid-cols-3">
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="size-4 text-fog" /> 12-month warranty
                </span>
                <span className="inline-flex items-center gap-2">
                  <Truck className="size-4 text-fog" /> 48-hour delivery
                </span>
                <span className="inline-flex items-center gap-2">
                  <BadgeCheck className="size-4 text-fog" /> No card online
                </span>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Full specifications — dark panel */}
        <section className="relative mt-24 overflow-hidden rounded-2xl border border-line bg-panel px-6 py-12 md:px-12 md:py-16">
          <div className="pointer-events-none absolute inset-0 dotted-grid opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
          <div className="relative grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-14">
            <Reveal>
              <span className="eyebrow">Specifications</span>
              <h2 className="mt-5 text-4xl leading-[0.9] font-semibold tracking-[-0.05em] md:text-6xl">
                The numbers.
              </h2>
              <p className="mt-4 max-w-sm leading-relaxed text-fog">
                Every figure is checked against the listing sheet before it goes live.
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <dl className="grid gap-x-10 sm:grid-cols-2">
                {fullSpecs.map((spec) => (
                  <div key={spec.label} className="flex items-baseline justify-between gap-4 border-b border-line py-4">
                    <dt className="text-[11px] font-semibold tracking-[0.16em] text-fog uppercase">{spec.label}</dt>
                    <dd className="text-right text-sm font-semibold text-fg">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </section>

        {/* Included */}
        {listing.features.length > 0 ? (
          <section className="mt-24 border-t border-line pt-14">
            <Reveal className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <span className="eyebrow">Included</span>
                <h2 className="mt-5 text-4xl leading-[0.9] font-semibold tracking-[-0.05em] md:text-6xl">
                  What comes with it.
                </h2>
              </div>
              <p className="max-w-xs text-sm leading-relaxed text-fog">
                Everything in the box, plus a 12-month Aurelia warranty.
              </p>
            </Reveal>
            <div className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
              {listing.features.map((feature, index) => (
                <Reveal key={feature} delay={(index % 3) * 0.05}>
                  <div className="flex h-full items-start gap-4 border-t border-line py-5">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-ghost text-fg">
                      <Check className="size-3.5" />
                    </span>
                    <span className="text-sm leading-relaxed text-fg/85">{feature}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>
        ) : null}

        {/* Delivery and returns */}
        <section className="mt-24 grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Truck,
              title: "48-hour delivery",
              copy: "Nationwide enclosed transport, fully insured door to door.",
            },
            {
              icon: ShieldCheck,
              title: "12-month warranty",
              copy: "Parts and labour on the powertrain, plus a 120-point inspection sheet with every machine.",
            },
            {
              icon: RotateCcw,
              title: "7-day exchange",
              copy: "Not the right fit? Return it within seven days in the same condition for an exchange or credit.",
            },
          ].map((item, index) => (
            <Reveal key={item.title} delay={index * 0.06}>
              <div className="h-full rounded-2xl border border-line bg-panel p-7">
                <div className="flex items-start justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl border border-line-2 bg-ghost text-fg">
                    <item.icon className="size-5" />
                  </span>
                  <span className="text-4xl font-semibold tracking-[-0.05em] text-fg/15 tabular-nums">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-6 text-2xl font-semibold tracking-[-0.03em] text-fg">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fog">{item.copy}</p>
              </div>
            </Reveal>
          ))}
        </section>

        {/* Related */}
        {related.length > 0 ? (
          <section className="mt-24 border-t border-line pt-14">
            <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <span className="eyebrow">Keep looking</span>
                <h2 className="mt-5 text-4xl leading-[0.9] font-semibold tracking-[-0.05em] md:text-6xl">
                  You may also like.
                </h2>
              </div>
              <Link href="/inventory" className={cn(buttonVariants({ variant: "secondary" }), "self-start md:self-auto")}>
                Back to inventory
              </Link>
            </Reveal>
            <div className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item, index) => (
                <Reveal key={item.id} delay={index * 0.06}>
                  <ProductCard listing={item} />
                </Reveal>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
