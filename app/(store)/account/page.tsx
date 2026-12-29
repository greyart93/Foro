import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, LayoutDashboard, PackageOpen, ShieldAlert, ShieldCheck } from "lucide-react";
import { ProductCard } from "@/components/site/product-card";
import { SignOutButton } from "@/components/site/sign-out-button";
import { SmartImage } from "@/components/site/smart-image";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { getPublishedListings } from "@/lib/catalog";
import { prisma } from "@/lib/prisma";
import { isAdminUser, requireUser } from "@/lib/session";
import { ORDER_STATUS_LABEL, cn, formatDate, formatPrice } from "@/lib/utils";
import type { OrderStatusValue } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your garage",
};

const STATUS_VARIANT: Record<OrderStatusValue, "warn" | "violet" | "default" | "success" | "danger"> = {
  PENDING: "warn",
  CONFIRMED: "violet",
  SHIPPED: "default",
  DELIVERED: "success",
  CANCELLED: "danger",
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string | string[] }>;
}) {
  const session = await requireUser("/account");
  const params = await searchParams;
  const notice = Array.isArray(params.notice) ? params.notice[0] : params.notice;
  const user = session.user as typeof session.user & { role?: string | null; createdAt?: Date };

  const orders = await prisma.order
    .findMany({
      where: { userId: session.user.id },
      include: {
        listing: { select: { title: true, slug: true, images: true, type: true } },
      },
      orderBy: { createdAt: "desc" },
    })
    .catch((error) => {
      console.error("[account] could not load orders:", error);
      return [];
    });

  const suggestions = await getPublishedListings({ sort: "newest" });
  const admin = isAdminUser(user);

  return (
    <div className="relative overflow-hidden pt-28 pb-24 md:pt-36 md:pb-32">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[34rem] w-[64rem] -translate-x-1/2 rounded-full bg-grape/25 blur-[150px]" />

      <div className="container-x relative">
        <span className="eyebrow">Your garage</span>
        <h1 className="mt-5 text-[clamp(3rem,7vw,6.5rem)] leading-[0.86] font-semibold tracking-[-0.06em]">
          Welcome back, <span className="text-gradient">{(user.name ?? "driver").split(" ")[0]}.</span>
        </h1>

        {notice === "admin-only" ? (
          <div className="mt-8 flex items-start gap-3 rounded-3xl border border-amber-400/25 bg-amber-400/10 p-5 text-sm text-amber-100 light:border-amber-600/30 light:bg-amber-500/10 light:text-amber-900">
            <ShieldAlert className="mt-0.5 size-5 shrink-0" />
            <div>
              That area is for the store admin. Ask your store admin to add <span className="font-semibold">{user.email}</span>{" "}
              to <code className="rounded bg-black/30 px-1">ADMIN_EMAILS</code> in the server settings, then sign in
              again.
            </div>
          </div>
        ) : null}

        <div className="mt-12 grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-12">
          {/* Profile — cream card */}
          <aside className="h-fit rounded-[2rem] bg-cream p-7 text-ink lg:sticky lg:top-28">
            <div className="flex items-center gap-4">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="size-16 rounded-full object-cover ring-2 ring-plum/30"
                />
              ) : (
                <span className="flex size-16 items-center justify-center rounded-full bg-ink text-xl font-bold text-gold">
                  {(user.name ?? "A").slice(0, 1).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <div className="truncate text-xl font-semibold tracking-[-0.02em]">{user.name}</div>
                <div className="truncate text-sm text-ink/60">{user.email}</div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Badge variant="gold" className="border-plum/25 bg-plum/10 text-plum">
                <ShieldCheck className="size-3" /> Google account
              </Badge>
              {admin ? <Badge variant="violet">Admin</Badge> : null}
              {user.createdAt ? (
                <Badge variant="muted" className="border-ink/15 bg-ink/5 text-ink/65">
                  Member since {formatDate(user.createdAt)}
                </Badge>
              ) : null}
            </div>

            <div className="mt-7 flex flex-col gap-3 border-t border-ink/10 pt-6">
              {admin ? (
                <Link
                  href="/admin"
                  className={cn(buttonVariants({ size: "default" }), "w-full bg-ink text-cream hover:bg-grape hover:shadow-none")}
                >
                  <LayoutDashboard className="size-4" /> Open admin
                </Link>
              ) : (
                <Link
                  href="/inventory"
                  className={cn(buttonVariants({ size: "default" }), "w-full bg-ink text-cream hover:bg-grape hover:shadow-none")}
                >
                  Browse inventory <ArrowUpRight className="size-4" />
                </Link>
              )}
              <SignOutButton />
            </div>
          </aside>

          {/* Orders */}
          <section>
            <div className="flex items-end justify-between gap-4 border-b border-line pb-5">
              <div>
                <h2 className="text-3xl font-semibold tracking-[-0.035em] md:text-4xl">Your requests</h2>
                <p className="mt-1.5 text-sm text-fog">Reservations and viewing bookings linked to your account.</p>
              </div>
              <span className="text-sm text-fog tabular-nums">
                {orders.length} {orders.length === 1 ? "order" : "orders"}
              </span>
            </div>

            {orders.length === 0 ? (
              <div className="mt-6 flex flex-col items-center rounded-[2rem] border border-dashed border-line-2 px-6 py-16 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-ghost text-accent">
                  <PackageOpen className="size-6" />
                </span>
                <h3 className="mt-5 text-2xl font-semibold tracking-[-0.03em]">Nothing here yet</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-fog">
                  When you reserve a car, bike or part, or book a viewing, it will show up here with its status.
                </p>
                <Link href="/inventory" className={cn(buttonVariants({ variant: "secondary" }), "mt-6")}>
                  Find something to love
                </Link>
              </div>
            ) : (
              <ul className="mt-6 flex flex-col gap-4">
                {orders.map((order) => {
                  const image = order.listing.images[0];
                  const status = order.status as OrderStatusValue;
                  return (
                    <li
                      key={order.id}
                      className="flex flex-col gap-5 rounded-[1.75rem] border border-line bg-panel/60 p-4 transition hover:border-line-2 sm:flex-row sm:items-center"
                    >
                      <Link
                        href={`/inventory/${order.listing.slug}`}
                        className="relative h-28 w-full shrink-0 overflow-hidden rounded-2xl bg-panel-2 sm:h-24 sm:w-36"
                      >
                        {image ? <SmartImage src={image} alt={order.listing.title} sizes="144px" className="object-cover" /> : null}
                      </Link>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={STATUS_VARIANT[status]}>{ORDER_STATUS_LABEL[status]}</Badge>
                          {order.amount === 0 ? <Badge variant="muted">Viewing</Badge> : null}
                        </div>
                        <Link
                          href={`/inventory/${order.listing.slug}`}
                          className="mt-2 block truncate text-xl font-semibold tracking-[-0.03em] transition hover:text-accent"
                        >
                          {order.listing.title}
                        </Link>
                        <div className="mt-1 text-xs text-fog">
                          Ref <span className="font-semibold text-fg/80">{order.number}</span> · {formatDate(order.createdAt)}
                        </div>
                      </div>

                      <div className="shrink-0 text-left sm:pr-2 sm:text-right">
                        <div className="text-lg font-semibold text-accent tabular-nums">
                          {order.amount === 0 ? "Free" : formatPrice(order.amount)}
                        </div>
                        <div className="text-[10px] tracking-[0.16em] text-fog uppercase">
                          {order.amount === 0 ? "Viewing booking" : "Pay on confirmation"}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {suggestions.length > 0 ? (
          <section className="mt-24 border-t border-line pt-14">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <span className="eyebrow">Fresh on the floor</span>
                <h2 className="mt-5 text-4xl leading-[0.9] font-semibold tracking-[-0.05em] md:text-6xl">Worth a look.</h2>
              </div>
              <Link href="/inventory" className={cn(buttonVariants({ variant: "secondary" }), "self-start md:self-auto")}>
                View everything
              </Link>
            </div>
            <div className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {suggestions.slice(0, 3).map((item) => (
                <ProductCard key={item.id} listing={item} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
