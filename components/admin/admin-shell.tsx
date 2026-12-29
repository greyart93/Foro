"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ClipboardList, LayoutDashboard, Package } from "lucide-react";
import { SignOutButton } from "@/components/site/sign-out-button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/inventory", label: "Inventory", icon: Package, exact: false },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList, exact: false },
];

export function AdminShell({
  user,
  children,
}: {
  user: { name?: string | null; email?: string | null; image?: string | null };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = (item: (typeof NAV)[number]) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  return (
    <div className="relative min-h-svh bg-canvas">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -top-48 right-0 h-[34rem] w-[48rem] rounded-full bg-grape/20 blur-[150px]" />
        <div className="absolute bottom-0 left-0 size-[26rem] rounded-full bg-plum/15 blur-[140px]" />
      </div>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-panel lg:flex">
        <div className="px-6 pt-7 pb-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="relative flex size-8 items-center justify-center">
              <span className="absolute inset-0 rotate-45 rounded-[9px] border border-gold/70" />
              <span className="size-1.5 rounded-full bg-gold" />
            </span>
            <span className="text-[15px] leading-none font-semibold tracking-[-0.02em]">
              AURELIA
              <span className="mt-1 block text-[8px] font-medium tracking-[0.34em] text-fog">ADMIN</span>
            </span>
          </Link>
        </div>

        <nav className="flex flex-1 flex-col gap-1 px-3" aria-label="Admin">
          <div className="px-3 pb-2 text-[10px] font-semibold tracking-[0.24em] text-fog uppercase">Manage</div>
          {NAV.map((item) => {
            const isActive = active(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition",
                  isActive
                    ? "bg-cream text-ink light:bg-ink light:text-cream"
                    : "text-fg/70 hover:bg-ghost hover:text-fg",
                )}
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            );
          })}

          <div className="mt-6 px-3 pb-2 text-[10px] font-semibold tracking-[0.24em] text-fog uppercase">Storefront</div>
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold text-fg/70 transition hover:bg-ghost hover:text-fg"
          >
            <span className="flex items-center gap-3">
              <ArrowUpRight className="size-4" /> View store
            </span>
            <span className="text-[10px] tracking-[0.16em] text-fog uppercase">Live</span>
          </Link>
          <ThemeToggle
            label
            className="mt-1 h-11 w-full justify-start rounded-xl border-transparent px-3.5 text-sm font-semibold"
          />
        </nav>

        <div className="m-3 rounded-2xl bg-cream p-4 text-ink">
          <div className="flex items-center gap-3">
            {user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.image} alt="" referrerPolicy="no-referrer" className="size-10 rounded-full object-cover ring-2 ring-plum/30" />
            ) : (
              <span className="flex size-10 items-center justify-center rounded-full bg-ink text-sm font-bold text-gold">
                {(user.name ?? user.email ?? "A").slice(0, 1).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold">{user.name ?? "Admin"}</div>
              <div className="truncate text-[11px] text-ink/55">{user.email}</div>
            </div>
          </div>
          <div className="mt-4">
            <SignOutButton className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-ink px-4 text-xs font-semibold text-cream transition hover:bg-grape disabled:opacity-60" />
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 bg-panel/95 backdrop-blur-xl lg:hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-3.5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="relative flex size-7 items-center justify-center">
              <span className="absolute inset-0 rotate-45 rounded-lg border border-gold/70" />
              <span className="size-1.5 rounded-full bg-gold" />
            </span>
            <span className="text-sm font-semibold tracking-[-0.02em]">AURELIA ADMIN</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="inline-flex items-center gap-1.5 text-xs text-fog transition hover:text-accent">
              View store <ArrowUpRight className="size-3.5" />
            </Link>
            <ThemeToggle />
          </div>
        </div>
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-3">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap transition",
                active(item)
                  ? "bg-cream text-ink light:bg-ink light:text-cream"
                  : "bg-ghost text-fg/75",
              )}
            >
              <item.icon className="size-3.5" /> {item.label}
            </Link>
          ))}
        </div>
      </div>

      <main className="relative min-h-svh lg:pl-64">
        <div className="mx-auto w-full max-w-6xl px-5 pt-8 pb-20 md:px-10 lg:pt-10">{children}</div>
      </main>
    </div>
  );
}
