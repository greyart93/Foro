"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Mail, MapPin, Phone } from "lucide-react";
import { updateOrderStatus } from "@/app/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ORDER_STATUS_LABEL, formatDateTime, formatPrice } from "@/lib/utils";
import type { OrderDTO, OrderStatusValue } from "@/lib/types";

const STATUSES: OrderStatusValue[] = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

export function OrdersTable({ orders }: { orders: OrderDTO[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function changeStatus(id: string, status: OrderStatusValue) {
    setError(null);
    setBusyId(id);
    startTransition(async () => {
      const res = await updateOrderStatus(id, status);
      if (!res.ok) setError(res.error);
      setBusyId(null);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {error ? (
        <div className="rounded-2xl border border-red-400/25 bg-red-400/10 px-4 py-3 text-sm text-red-200 light:border-red-700/30 light:bg-red-500/10 light:text-red-700">{error}</div>
      ) : null}

      {orders.length === 0 ? (
        <div className="flex flex-col items-center rounded-4xl border border-dashed border-line-2 bg-panel/50 px-6 py-16 text-center">
          <h2 className="text-2xl font-semibold tracking-[-0.02em]">No requests yet</h2>
          <p className="mt-2 max-w-md text-sm text-fog">
            When a customer reserves a machine or books a viewing, the request lands here with their contact details.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map((order) => {
            const busy = pending && busyId === order.id;
            return (
              <article key={order.id} className="rounded-4xl border border-line bg-panel/70 p-5 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold tracking-[-0.01em]">{order.number}</span>
                      {order.amount === 0 ? <Badge variant="muted">Viewing request</Badge> : <Badge variant="gold">Reservation</Badge>}
                    </div>
                    <div className="mt-1 text-xs text-fog">{formatDateTime(order.createdAt)}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    {busy ? <Loader2 className="size-4 animate-spin text-accent" /> : null}
                    <Select
                      value={order.status}
                      onValueChange={(value) => changeStatus(order.id, value as OrderStatusValue)}
                      disabled={busy}
                    >
                      <SelectTrigger className="h-9 w-40 rounded-full text-xs" aria-label={`Order status for ${order.number}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {ORDER_STATUS_LABEL[status]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mt-5 grid gap-5 border-t border-line pt-5 md:grid-cols-[1.1fr_1fr_0.9fr]">
                  <div>
                    <div className="text-[10px] font-semibold tracking-[0.2em] text-fog uppercase">Machine</div>
                    <Link
                      href={`/inventory/${order.listingSlug ?? ""}`}
                      target="_blank"
                      className="mt-1.5 block text-lg font-semibold tracking-[-0.02em] transition hover:text-accent"
                    >
                      {order.listingTitle ?? "Listing"}
                    </Link>
                    <div className="mt-1 text-sm font-semibold text-accent tabular-nums">
                      {order.amount === 0 ? "Free viewing" : formatPrice(order.amount)}
                    </div>
                    {order.note ? (
                      <p className="mt-3 rounded-2xl border border-line bg-canvas/50 p-3 text-xs leading-relaxed text-fg/80">
                        “{order.note}”
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <div className="text-[10px] font-semibold tracking-[0.2em] text-fog uppercase">Customer</div>
                    <div className="mt-1.5 text-sm font-semibold">{order.customerName}</div>
                    <div className="mt-2 space-y-1.5 text-xs text-fog">
                      <a href={`mailto:${order.email}`} className="flex items-center gap-2 transition hover:text-accent">
                        <Mail className="size-3.5 shrink-0" /> {order.email}
                      </a>
                      <a href={`tel:${order.phone}`} className="flex items-center gap-2 transition hover:text-accent">
                        <Phone className="size-3.5 shrink-0" /> {order.phone}
                      </a>
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-semibold tracking-[0.2em] text-fog uppercase">Delivery</div>
                    <div className="mt-1.5 flex gap-2 text-xs leading-relaxed text-fog">
                      <MapPin className="mt-0.5 size-3.5 shrink-0" />
                      <span>
                        {order.address}
                        <br />
                        {order.city}, {order.postalCode}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
