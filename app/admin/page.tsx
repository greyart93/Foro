import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  Eye,
  Package,
  Plus,
  TrendingUp,
} from "lucide-react";
import { SmartImage } from "@/components/site/smart-image";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { ORDER_STATUS_LABEL, STATUS_LABEL, TYPE_LABEL, cn, formatDateTime, formatPrice } from "@/lib/utils";
import type { ListingStatusValue, OrderStatusValue } from "@/lib/types";

export const dynamic = "force-dynamic";

const LISTING_VARIANT: Record<ListingStatusValue, "success" | "muted" | "warn" | "default"> = {
  PUBLISHED: "success",
  DRAFT: "muted",
  RESERVED: "warn",
  SOLD: "default",
};

const ORDER_VARIANT: Record<OrderStatusValue, "warn" | "violet" | "default" | "success" | "danger"> = {
  PENDING: "warn",
  CONFIRMED: "violet",
  SHIPPED: "default",
  DELIVERED: "success",
  CANCELLED: "danger",
};

export default async function AdminOverviewPage() {
  await requireAdmin("/admin");
  const [listings, orders] = await Promise.all([
    prisma.listing.findMany({ orderBy: { updatedAt: "desc" } }),
    prisma.order.findMany({
      include: { listing: { select: { title: true } }, user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const live = listings.filter((item) => item.status === "PUBLISHED").length;
  const drafts = listings.filter((item) => item.status === "DRAFT").length;
  const openOrders = orders.filter((order) => order.status === "PENDING" || order.status === "CONFIRMED").length;
  const revenue = orders
    .filter((order) => order.status !== "CANCELLED")
    .reduce((total, order) => total + order.amount, 0);

  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (6 - index));
    const next = new Date(day);
    next.setDate(day.getDate() + 1);
    const count = orders.filter((order) => {
      const created = new Date(order.createdAt);
      return created >= day && created < next;
    }).length;
    return {
      label: day.toLocaleDateString("en-US", { weekday: "short" }),
      count,
    };
  });
  const maxDay = Math.max(1, ...days.map((day) => day.count));

  const stats = [
    {
      label: "Live listings",
      value: String(live),
      hint: `${listings.length} total · ${drafts} drafts`,
      icon: Eye,
      cream: true,
    },
    {
      label: "Open orders",
      value: String(openOrders),
      hint: `${orders.length} all time`,
      icon: ClipboardList,
      cream: false,
    },
    {
      label: "Revenue booked",
      value: formatPrice(revenue, { compact: true }),
      hint: "Excludes cancelled orders",
      icon: CircleDollarSign,
      cream: false,
    },
    {
      label: "Orders this week",
      value: String(days.reduce((total, day) => total + day.count, 0)),
      hint: "Last 7 days",
      icon: TrendingUp,
      cream: false,
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col justify-between gap-5 border-b border-line pb-7 md:flex-row md:items-end">
        <div>
          <span className="eyebrow">Admin</span>
          <h1 className="mt-4 text-5xl leading-[0.9] font-semibold tracking-[-0.055em] md:text-6xl">Overview</h1>
          <p className="mt-3 max-w-xl text-sm text-fog">
            Publish stock, watch orders come in, and keep everything moving. Changes here update the live site.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/inventory/new" className={cn(buttonVariants({ size: "default" }), "h-11")}>
            <Plus className="size-4" /> Add listing
          </Link>
          <Link href="/inventory" target="_blank" className={cn(buttonVariants({ variant: "secondary" }), "h-11")}>
            View store <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </header>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={cn(
              "relative overflow-hidden rounded-[1.75rem] p-6 transition",
              stat.cream ? "bg-cream text-ink" : "border border-line bg-panel/60 hover:border-line-2",
            )}
          >
            <div className="flex items-start justify-between">
              <span
                className={cn(
                  "text-[10px] font-semibold tracking-[0.2em] uppercase",
                  stat.cream ? "text-plum" : "text-fog",
                )}
              >
                {stat.label}
              </span>
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-xl",
                  stat.cream ? "bg-ink text-gold" : "bg-gold/12 text-accent",
                )}
              >
                <stat.icon className="size-4" />
              </span>
            </div>
            <div className="mt-5 text-5xl leading-none font-semibold tracking-[-0.05em] tabular-nums">
              {stat.value}
            </div>
            <div className={cn("mt-2 text-xs", stat.cream ? "text-ink/55" : "text-fog")}>{stat.hint}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Recent orders */}
        <section className="rounded-[1.75rem] border border-line bg-panel/60 p-6 md:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.025em]">Latest requests</h2>
              <p className="mt-1 text-xs text-fog">Reservations and viewing bookings from the storefront.</p>
            </div>
            <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover-line">
              All orders <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-line-2 p-8 text-center text-sm text-fog">
              No orders yet. Share the storefront and they will show up here.
            </div>
          ) : (
            <ul className="mt-5 divide-y divide-line">
              {orders.slice(0, 5).map((order) => {
                const status = order.status as OrderStatusValue;
                return (
                  <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold">{order.listing.title}</span>
                        {order.amount === 0 ? <Badge variant="muted">Viewing</Badge> : null}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-fog">
                        {order.number} · {order.user.name ?? order.customerName} · {formatDateTime(order.createdAt)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-accent tabular-nums">
                        {order.amount === 0 ? "—" : formatPrice(order.amount)}
                      </span>
                      <Badge variant={ORDER_VARIANT[status]}>{ORDER_STATUS_LABEL[status]}</Badge>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Orders per day */}
        <section className="rounded-[1.75rem] border border-line bg-panel/60 p-6 md:p-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.025em]">Orders this week</h2>
              <p className="mt-1 text-xs text-fog">Last 7 days</p>
            </div>
            <span className="flex size-9 items-center justify-center rounded-xl bg-gold/12 text-accent">
              <CalendarDays className="size-4" />
            </span>
          </div>
          <div className="mt-8 flex h-40 items-end gap-2.5">
            {days.map((day) => (
              <div key={day.label} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[11px] font-semibold text-fg/80 tabular-nums">{day.count}</span>
                <div
                  className={cn(
                    "w-full rounded-t-md transition-all",
                    day.count > 0 ? "bg-gradient-to-t from-grape via-plum-2 to-gold" : "bg-ghost",
                  )}
                  style={{ height: `${Math.max(6, (day.count / maxDay) * 100)}%` }}
                />
                <span className="text-[10px] tracking-[0.14em] text-fog uppercase">{day.label}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recent listings */}
      <section className="rounded-[1.75rem] border border-line bg-panel/60 p-6 md:p-7">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.025em]">Recently touched listings</h2>
            <p className="mt-1 text-xs text-fog">The last machines you created or edited.</p>
          </div>
          <Link href="/admin/inventory" className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover-line">
            Manage inventory <ArrowUpRight className="size-3.5" />
          </Link>
        </div>

        {listings.length === 0 ? (
          <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-line-2 p-10 text-center">
            <Package className="size-6 text-accent" />
            <p className="mt-3 text-sm text-fog">No listings yet. Add your first car, bike or part.</p>
            <Link href="/admin/inventory/new" className={cn(buttonVariants({ size: "sm" }), "mt-4")}>
              <Plus className="size-3.5" /> Add listing
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {listings.slice(0, 6).map((listing) => {
              const status = listing.status as ListingStatusValue;
              return (
                <Link
                  key={listing.id}
                  href={`/admin/inventory/${listing.id}`}
                  className="group flex items-center gap-4 rounded-2xl bg-canvas/50 p-3 transition hover:bg-canvas/80"
                >
                  <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-panel-2">
                    {listing.images[0] ? (
                      <SmartImage src={listing.images[0]} alt="" sizes="96px" className="object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold transition group-hover:text-accent">
                        {listing.title}
                      </span>
                      <Badge variant={LISTING_VARIANT[status]}>{STATUS_LABEL[status]}</Badge>
                    </div>
                    <div className="mt-1 truncate text-xs text-fog">
                      {TYPE_LABEL[listing.type]} · {listing.category} · {formatPrice(listing.price)}
                    </div>
                  </div>
                  <ArrowUpRight className="size-4 shrink-0 text-fog transition group-hover:text-accent" />
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
