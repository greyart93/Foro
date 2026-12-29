"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRight, ChevronDown, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { getLenis } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

const MENU_LINKS = [
  { href: "/", label: "Home", img: "/products/vanta-gt.png", meta: "Start here" },
  { href: "/inventory?type=CAR", label: "Cars", img: "/products/kestrel-r.png", meta: "Grand tourers & more" },
  { href: "/inventory?type=BIKE", label: "Motorcycles", img: "/products/halcyon-900.png", meta: "Cafe racers & electric" },
  { href: "/inventory?type=PART", label: "Parts & gear", img: "/products/part-helmet.svg", meta: "Exhausts, helmets, suspension" },
  { href: "/inventory", label: "All inventory", img: "/products/orin-x7.png", meta: "Everything in stock" },
  { href: "/account", label: "Account", img: "/products/nyx-e.png", meta: "Your orders" },
];

// Top-bar groups, in the style of vercel.com: text links, with a small chevron on dropdowns.
const NAV_GROUPS = [
  {
    label: "Inventory",
    href: "/inventory",
    children: [
      { href: "/inventory?type=CAR", label: "Cars", meta: "Grand tourers, SUVs, roadsters" },
      { href: "/inventory?type=BIKE", label: "Motorcycles", meta: "Cafe racers & electric sport" },
      { href: "/inventory?type=PART", label: "Parts & gear", meta: "Exhausts, helmets, suspension" },
    ],
  },
  {
    label: "Cars",
    href: "/inventory?type=CAR",
    children: [
      { href: "/inventory?type=CAR", label: "All cars", meta: "Every car in stock" },
      { href: "/inventory/vanta-gt", label: "Vanta GT", meta: "Grand tourer · 612 hp" },
      { href: "/inventory/orin-x7", label: "Orin X7", meta: "Electric SUV · 340 mi range" },
      { href: "/inventory/kestrel-r", label: "Kestrel R", meta: "Track roadster · 478 hp" },
    ],
  },
  {
    label: "Bikes",
    href: "/inventory?type=BIKE",
    children: [
      { href: "/inventory?type=BIKE", label: "All motorcycles", meta: "Every bike in stock" },
      { href: "/inventory/halcyon-900", label: "Halcyon 900", meta: "Cafe racer · 94 hp" },
      { href: "/inventory/nyx-e", label: "Nyx E", meta: "Electric sport · 110 hp" },
    ],
  },
  { label: "Parts", href: "/inventory?type=PART" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [preview, setPreview] = useState(MENU_LINKS[0].img);
  const [accountOpen, setAccountOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (value) => {
    setScrolled(value > 8);
  });

  // Close the menu after a route change.
  useEffect(() => {
    setOpen(false);
    setAccountOpen(false);
    setOpenGroup(null);
  }, [pathname]);

  // Tuck the page back and lock scrolling while the menu is open.
  useEffect(() => {
    const shell = document.getElementById("page-shell");
    if (shell) shell.setAttribute("data-menu", open ? "open" : "closed");
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      document.documentElement.classList.add("lenis-stopped");
    } else {
      lenis?.start();
      document.documentElement.classList.remove("lenis-stopped");
    }
    return () => {
      document.documentElement.classList.remove("lenis-stopped");
      shell?.setAttribute("data-menu", "closed");
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (!accountOpen) return;
    const onClick = (event: MouseEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) setAccountOpen(false);
    };
    window.addEventListener("mousedown", onClick);
    return () => window.removeEventListener("mousedown", onClick);
  }, [accountOpen]);

  const user = session?.user as
    | { name?: string | null; email?: string | null; image?: string | null; role?: string | null }
    | undefined;
  const isAdmin = user?.role === "admin";
  const initials = (user?.name ?? user?.email ?? "A")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function handleSignOut() {
    setAccountOpen(false);
    setOpen(false);
    await signOut();
    window.location.href = "/";
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div
          className={cn(
            "border-b border-line bg-canvas/80 backdrop-blur-xl transition-colors",
            scrolled && "bg-canvas/90",
          )}
        >
          <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6">
            {/* Left: mark + product/nav groups, like the Vercel top bar */}
            <div className="flex min-w-0 items-center gap-1 lg:gap-2">
              <Link href="/" className="-ml-1.5 flex shrink-0 items-center gap-2.5 px-1.5 py-2" aria-label="Aurelia Motorworks — home">
                <svg width="26" height="22" viewBox="0 0 26 22" fill="none" aria-hidden="true" className="shrink-0 text-fg">
                  <path d="M13 1 25 21H1L13 1Z" fill="currentColor" />
                  <path d="M9.5 16.5 13 11l3.5 5.5" stroke="var(--color-canvas)" strokeWidth="1.4" strokeLinejoin="round" />
                </svg>
                <span className="hidden text-[15px] leading-none font-semibold tracking-[-0.02em] text-fg sm:block">
                  AURELIA
                  <span className="mt-1 block text-[8px] font-medium tracking-[0.32em] text-fog">MOTORWORKS</span>
                </span>
              </Link>

              <nav className="hidden items-center lg:flex" aria-label="Primary">
                {NAV_GROUPS.map((group) => {
                  const active = pathname === group.href;
                  const hasChildren = "children" in group && Array.isArray(group.children);
                  const isOpen = openGroup === group.label;
                  return (
                    <div
                      key={group.label}
                      className="relative"
                      onMouseEnter={() => hasChildren && setOpenGroup(group.label)}
                      onMouseLeave={() => setOpenGroup(null)}
                      onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpenGroup(null);
                      }}
                    >
                      <div className="flex items-center">
                        <Link
                          href={group.href}
                          className={cn(
                            "flex h-9 items-center rounded-md px-3 text-[13.5px] transition-colors",
                            active ? "text-fg" : "text-fog hover:text-fg",
                          )}
                          aria-current={active ? "page" : undefined}
                          aria-haspopup={hasChildren ? "menu" : undefined}
                          aria-expanded={hasChildren ? isOpen : undefined}
                        >
                          {group.label}
                        </Link>
                        {hasChildren ? (
                          <button
                            type="button"
                            tabIndex={-1}
                            aria-hidden="true"
                            onClick={() => setOpenGroup(isOpen ? null : group.label)}
                            className="cursor-pointer -ml-2.5 flex h-9 items-center pr-1.5 text-fog transition-colors hover:text-fg"
                          >
                            <ChevronDown className={cn("size-3.5 transition-transform duration-200", isOpen && "rotate-180")} />
                          </button>
                        ) : null}
                      </div>

                      <AnimatePresence>
                        {hasChildren && isOpen ? (
                          <motion.div
                            role="menu"
                            initial={{ opacity: 0, y: 6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 4, scale: 0.98 }}
                            transition={{ duration: 0.16, ease: "easeOut" }}
                            className="absolute top-full left-0 w-64 origin-top-left pt-1"
                          >
                            <div className="rounded-xl border border-line bg-panel p-1.5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)]">
                              {(group.children ?? []).map((child) => (
                                <Link
                                  key={child.href + child.label}
                                  href={child.href}
                                  role="menuitem"
                                  onClick={() => setOpenGroup(null)}
                                  className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-ghost"
                                >
                                  <span className="min-w-0">
                                    <span className="block text-[13px] font-medium text-fg">{child.label}</span>
                                    <span className="block truncate text-[11.5px] text-fog">{child.meta}</span>
                                  </span>
                                  <ArrowUpRight className="size-3.5 shrink-0 text-fog/70" />
                                </Link>
                              ))}
                            </div>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </nav>
            </div>

            {/* Right: quiet text buttons, then the primary button — the Vercel pattern */}
            <div className="flex shrink-0 items-center gap-2">
              <ThemeToggle />
              {user ? (
                <div className="relative" ref={accountRef}>
                  <button
                    type="button"
                    onClick={() => setAccountOpen((value) => !value)}
                    className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-line-2 px-2.5 text-[13px] text-fg transition-colors hover:bg-ghost"
                    aria-expanded={accountOpen}
                    aria-haspopup="menu"
                  >
                    {user.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.image} alt="" referrerPolicy="no-referrer" className="size-6 rounded-full object-cover" />
                    ) : (
                      <span className="flex size-6 items-center justify-center rounded-full bg-fg text-[10px] font-bold text-canvas">
                        {initials}
                      </span>
                    )}
                    <span className="hidden max-w-24 truncate font-medium sm:block">{user.name?.split(" ")[0] ?? "Account"}</span>
                  </button>

                  <AnimatePresence>
                    {accountOpen ? (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 4, scale: 0.98 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="absolute top-11 right-0 w-64 origin-top-right rounded-xl border border-line bg-panel p-1.5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)]"
                      >
                        <div className="px-3 py-2">
                          <div className="truncate text-[13px] font-medium text-fg">{user.name ?? "Signed in"}</div>
                          <div className="truncate text-[11.5px] text-fog">{user.email}</div>
                        </div>
                        <div className="my-1 h-px bg-line" />
                        <Link
                          href="/account"
                          role="menuitem"
                          onClick={() => setAccountOpen(false)}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-fg/80 transition-colors hover:bg-ghost hover:text-fg"
                        >
                          <UserRound className="size-4" /> Account & orders
                        </Link>
                        {isAdmin ? (
                          <Link
                            href="/admin"
                            role="menuitem"
                            onClick={() => setAccountOpen(false)}
                            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-fg/80 transition-colors hover:bg-ghost hover:text-fg"
                          >
                            <LayoutDashboard className="size-4" /> Admin studio
                          </Link>
                        ) : null}
                        <button
                          type="button"
                          role="menuitem"
                          onClick={handleSignOut}
                          className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] text-fg/80 transition-colors hover:bg-ghost hover:text-fg"
                        >
                          <LogOut className="size-4" /> Sign out
                        </button>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  href="/login"
                  className={cn(
                    "hidden h-9 items-center rounded-lg border border-line-2 px-3.5 text-[13px] text-fg transition-colors hover:bg-ghost sm:inline-flex",
                    isPending && "opacity-70",
                  )}
                >
                  Log In
                </Link>
              )}

              <Link
                href="/inventory"
                className="hidden h-9 items-center rounded-lg bg-fg px-3.5 text-[13px] font-medium text-canvas transition-opacity hover:opacity-85 sm:inline-flex"
              >
                Explore cars
              </Link>

              <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-controls="site-menu"
                aria-label={open ? "Close menu" : "Open menu"}
                className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-line-2 text-fg transition-colors hover:bg-ghost lg:hidden"
              >
                <span className="relative flex h-3.5 w-4 flex-col justify-center gap-[5px]">
                  <motion.span
                    className="block h-[1.5px] w-full rounded bg-current"
                    animate={{ rotate: open ? 45 : 0, y: open ? 3.25 : 0 }}
                    transition={{ duration: 0.3 }}
                  />
                  <motion.span
                    className="block h-[1.5px] w-full rounded bg-current"
                    animate={{ rotate: open ? -45 : 0, y: open ? -3.25 : 0 }}
                    transition={{ duration: 0.3 }}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Full-screen menu overlay for small screens */}
      <motion.div
        id="site-menu"
        aria-hidden={!open}
        initial={false}
        animate={{
          clipPath: open ? "polygon(0% 0%, 100% 0%, 100% 112%, 0% 100%)" : "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)",
        }}
        transition={{ duration: 0.95, ease: EASE }}
        className={cn("fixed inset-0 z-40 overflow-hidden bg-canvas", open ? "pointer-events-auto" : "pointer-events-none")}
        style={{ willChange: "clip-path" }}
      >
        <div className="relative z-10 mx-auto flex h-full w-full max-w-[90rem] flex-col px-5 pt-24 pb-8 md:px-8 md:pt-28">
          <nav aria-label="Site menu" className="flex flex-1 flex-col justify-center">
            {MENU_LINKS.map((item, index) => (
              <div key={item.href} className="overflow-hidden border-b border-line">
                <motion.div
                  initial={false}
                  animate={{ y: open ? "0%" : "118%" }}
                  transition={{ duration: 0.8, ease: EASE, delay: open ? 0.2 + index * 0.05 : 0 }}
                >
                  <Link
                    href={item.href}
                    tabIndex={open ? 0 : -1}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline justify-between gap-4 py-4"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="w-6 shrink-0 text-[11px] text-fog/70 tabular-nums">0{index + 1}</span>
                      <span className="text-[clamp(1.9rem,7.5vw,3rem)] leading-none font-medium tracking-[-0.04em] text-fg">
                        {item.label}
                      </span>
                    </span>
                    <span className="hidden text-[11px] tracking-[0.16em] text-fog uppercase sm:inline">{item.meta}</span>
                  </Link>
                </motion.div>
              </div>
            ))}
          </nav>

          <motion.div
            initial={false}
            animate={{ opacity: open ? 1 : 0 }}
            transition={{ duration: 0.5, delay: open ? 0.45 : 0 }}
            className="flex items-center justify-between gap-4 pt-6 text-xs text-fog"
          >
            <span className="tracking-[0.16em] uppercase">Cars · Motorcycles · Parts</span>
            <Link href="/inventory" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} className="text-fg hover-line">
              Browse stock
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </>
  );
}
