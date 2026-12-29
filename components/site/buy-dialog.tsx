"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Chrome, Loader2, ShieldCheck } from "lucide-react";
import { createOrder } from "@/app/actions/orders";
import { signIn, useSession } from "@/lib/auth-client";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, Input, Textarea } from "@/components/ui/input";
import { cn, formatPrice } from "@/lib/utils";
import type { ListingDTO } from "@/lib/types";

const EMPTY_FORM = {
  customerName: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  postalCode: "",
  note: "",
};

export function BuyDialog({
  listing,
  intent,
  trigger,
  authReady,
}: {
  listing: ListingDTO;
  intent: "buy" | "viewing";
  trigger: React.ReactNode;
  authReady: boolean;
}) {
  const { data: session } = useSession();
  const user = session?.user as { name?: string | null; email?: string | null } | undefined;

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isBuy = intent === "buy";
  const unavailable = listing.stock < 1 || listing.status !== "PUBLISHED";

  function setField<K extends keyof typeof EMPTY_FORM>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleGoogle() {
    setError(null);
    try {
      const res = await signIn.social({ provider: "google", callbackURL: `/inventory/${listing.slug}` });
      if (res?.error) {
        setError(res.error.message ?? "Google sign-in failed. Check your OAuth settings.");
      }
    } catch {
      setError("Google sign-in is not available right now. Check your OAuth settings.");
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await createOrder({
        listingId: listing.id,
        intent,
        customerName: form.customerName.trim() || user?.name || "",
        email: form.email.trim() || user?.email || "",
        phone: form.phone,
        address: form.address,
        city: form.city,
        postalCode: form.postalCode,
        note: form.note.trim() || undefined,
      });
      if (res.ok) {
        setResult(res.number);
        setForm(EMPTY_FORM);
      } else {
        setError(res.error);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setError(null);
          setResult(null);
        }
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <span className="eyebrow">{isBuy ? "Secure your machine" : "See it in person"}</span>
          <DialogTitle className="mt-2">
            {isBuy ? `Reserve the ${listing.title}` : `Book a viewing for the ${listing.title}`}
          </DialogTitle>
          <DialogDescription>
            {isBuy
              ? `${formatPrice(listing.price)} · No card needed today. We confirm stock, then arrange payment and delivery with you.`
              : "Pick a time that suits you. We confirm by email within one working day. No payment needed."}
          </DialogDescription>
        </DialogHeader>

        {result ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-gold/15 text-accent">
              <CheckCircle2 className="size-7" />
            </span>
            <div>
              <h3 className="text-xl font-semibold">Request received</h3>
              <p className="mt-1.5 text-sm text-fog">
                Reference <span className="font-semibold text-accent">{result}</span>. You can follow it from your
                account.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/account" className={cn(buttonVariants({ variant: "default" }), "h-11 px-5")}>
                View my orders
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className={cn(buttonVariants({ variant: "secondary" }), "h-11 cursor-pointer px-5")}
              >
                Keep browsing
              </button>
            </div>
          </div>
        ) : !session ? (
          <div className="flex flex-col gap-4">
            <div className="rounded-3xl border border-line bg-ghost p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-accent" />
                <div className="text-sm text-fog">
                  Sign in with Google to {isBuy ? "reserve" : "book"}. It takes one tap. We only use your name, email
                  and photo to manage your orders.
                </div>
              </div>
            </div>
            <Button size="lg" onClick={handleGoogle} disabled={!authReady} className="w-full">
              <Chrome className="size-4" /> Continue with Google
            </Button>
            {!authReady ? (
              <p className="text-xs leading-relaxed text-amber-200/90 light:text-amber-800">
                Google sign-in is not configured on this deployment yet. Add{" "}
                <code className="rounded bg-ghost-2 px-1">DATABASE_URL</code>,{" "}
                <code className="rounded bg-ghost-2 px-1">GOOGLE_CLIENT_ID</code> and{" "}
                <code className="rounded bg-ghost-2 px-1">GOOGLE_CLIENT_SECRET</code> to{" "}
                <code className="rounded bg-ghost-2 px-1">.env</code>, then restart the server.
              </p>
            ) : null}
            {error ? <p className="text-sm text-red-300 light:text-red-700">{error}</p> : null}
          </div>
        ) : unavailable ? (
          <div className="rounded-3xl border border-amber-400/25 bg-amber-400/10 p-5 text-sm text-amber-100 light:border-amber-600/30 light:bg-amber-500/10 light:text-amber-900">
            This item is no longer available to reserve. Browse the rest of the inventory instead.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name">
                <Input
                  value={form.customerName}
                  onChange={(event) => setField("customerName", event.target.value)}
                  placeholder={user?.name ?? "Alex Morgan"}
                  autoComplete="name"
                  aria-label="Full name"
                />
              </Field>
              <Field label="Email">
                <Input
                  type="email"
                  value={form.email}
                  onChange={(event) => setField("email", event.target.value)}
                  placeholder={user?.email ?? "you@example.com"}
                  autoComplete="email"
                  aria-label="Email"
                />
              </Field>
              <Field label="Phone">
                <Input
                  value={form.phone}
                  onChange={(event) => setField("phone", event.target.value)}
                  placeholder="Your phone number"
                  autoComplete="tel"
                  required
                  aria-label="Phone"
                />
              </Field>
              <Field label="Postal code">
                <Input
                  value={form.postalCode}
                  onChange={(event) => setField("postalCode", event.target.value)}
                  placeholder="Postal code"
                  autoComplete="postal-code"
                  required
                  aria-label="Postal code"
                />
              </Field>
              <Field label="Street address" className="sm:col-span-2">
                <Input
                  value={form.address}
                  onChange={(event) => setField("address", event.target.value)}
                  placeholder="Street and number"
                  autoComplete="street-address"
                  required
                  aria-label="Street address"
                />
              </Field>
              <Field label="City" className="sm:col-span-2">
                <Input
                  value={form.city}
                  onChange={(event) => setField("city", event.target.value)}
                  placeholder="City"
                  autoComplete="address-level2"
                  required
                  aria-label="City"
                />
              </Field>
              <Field
                label={isBuy ? "Note (optional)" : "Preferred day and time (optional)"}
                className="sm:col-span-2"
              >
                <Textarea
                  value={form.note}
                  onChange={(event) => setField("note", event.target.value)}
                  placeholder={
                    isBuy ? "Delivery timing, trade-in, financing question…" : "Saturday morning works best for me."
                  }
                  aria-label="Note"
                />
              </Field>
            </div>

            {error ? <p className="text-sm text-red-300 light:text-red-700">{error}</p> : null}

            <Button type="submit" size="lg" disabled={submitting} className="w-full">
              {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {submitting
                ? "Sending request…"
                : isBuy
                  ? `Reserve for ${formatPrice(listing.price)}`
                  : "Request viewing"}
            </Button>
            <p className="text-center text-[11px] leading-relaxed text-fog">
              Signed in as {user?.email}. No payment is taken online. A refundable deposit may be agreed by email.
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
