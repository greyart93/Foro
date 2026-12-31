"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowUpRight, ChevronDown, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import { getLenis } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { BrandLogo } from "@/components/site/logo";

const EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

const MENU_LINKS = [
  { href: "/", label: "Home", img: "/products/vanta-gt.png", meta: "Start here" },
  { href: "/inventory?type=CAR", label: "Cars", img: "/products/kestrel-r.png", meta: "Grand tourers & more" },
  { href: "/inventory?type=BIKE", label: "Motorcycles", img: "/products/halcyon-900.png", meta: "Cafe racers & electric" },
  { href: "/inventory?type=PART", label: "Parts & gear", img: "/products/part-helmet.png", meta: "Exhausts, helmets, suspension" },
  { href: "/inventory", label: "All inventory", img: "/products/orin-x7.png", meta: "Everything in stock" },
  { href: "/account", label: "Account", img: "/products/nyx-e.png", meta: "Your orders" },
];

type NavChild = { href: string; label: string; meta: string };
type NavGroup = { label: string; href: string; children?: NavChild[] };

// Top-bar groups, in the style of vercel.com: text links, with a small chevron on dropdowns.
const NAV_GROUPS: NavGroup[] = [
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

const PANEL_WIDTH = 280;
const PANEL_OFFSET = 12;
const SPRING = { type: "spring" as const, stiffness: 520, damping: 42, mass: 0.7 };
const MORPH = { type: "spring" as const, stiffness: 380, damping: 34, mass: 0.8 };

type PanelState = { label: string; left: number } | null;

export function Navbar() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [preview, setPreview] = useState(MENU_LINKS[0].img);
  const [accountOpen, setAccountOpen] = useState(false);
  const [panel, setPanel] = useState<PanelState>(null);
  const [instant, setInstant] = useState(true);
  const accountRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const triggersRef = useRef<Record<string, HTMLDivElement | null>>({});
  const closeTimer = useRef<number | null>(null);
  const firstOpen = useRef(true);

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (value) => {
    setScrolled(value > 8);
  });

  // Place the shared dropdown at the hovered group. When the panel is already
  // open it springs to the new spot (and morphs its size below) like vercel.com.
  const placePanel = useCallback((label: string) => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    const nav = navRef.current;
    const trigger = triggersRef.current[label];
    if (!nav || !trigger || !trigger.querySelector("[data-nav-child]")) {
      setPanel(null);
      return;
    }
    const navRect = nav.getBoundingClientRect();
    const rect = trigger.getBoundingClientRect();
    const rawLeft = rect.left - navRect.left + rect.width / 2 - PANEL_WIDTH / 2;
    const maxLeft = navRect.width - PANEL_WIDTH;
    const left = Math.max(-8, Math.min(maxLeft + 8, rawLeft));
    setInstant(firstOpen.current);
    firstOpen.current = false;
    setPanel((current) => (current?.label === label && current.left === left ? current : { label, left }));
  }, []);

  // Close when the pointer leaves both the bar and the dropdown.
  const scheduleClose = useCallback(() => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      setPanel(null);
      closeTimer.current = null;
    }, 160);
  }, []);

  const keepOpen = useCallback(() => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanel(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  // Close the menu after a route change.
  useEffect(() => {
    setOpen(false);
    setAccountOpen(false);
    setPanel(null);
    firstOpen.current = true;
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

  const activeGroup = panel ? NAV_GROUPS.find((group) => group.label === panel.label) : undefined;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div
          className={cn(
            "border-b border-line bg-canvas/80 backdrop-blur-xl transition-colors",
            scrolled && "bg-canvas/90",
          )}
          onMouseLeave={scheduleClose}
        >
          <div className="mx-auto flex h-16 w-full max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6">
            {/* Left: mark + product/nav groups, like the Vercel top bar */}
            <div className="flex min-w-0 items-center gap-1 lg:gap-2">
              <BrandLogo href="/" showWordmarkOnMobile={false} className="-ml-1.5 px-1.5 py-2" />

              <nav ref={navRef} className="relative hidden items-center lg:flex" aria-label="Primary">
                {NAV_GROUPS.map((group) => {
                  const active = pathname === group.href;
                  const hasChildren = Boolean(group.children?.length);
                  const isOpen = panel?.label === group.label;
                  return (
                    <div
                      key={group.label}
                      ref={(node) => {
                        triggersRef.current[group.label] = node;
                      }}
                      className="relative"
                      onMouseEnter={() => hasChildren && placePanel(group.label)}
                      onMouseLeave={scheduleClose}
                      onFocus={() => hasChildren && placePanel(group.label)}
                      onBlur={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget as Node)) scheduleClose();
                      }}
                    >
                      <div className="flex items-center">
                        <Link
                          href={group.href}
                          className={cn(
                            "flex h-9 items-center rounded-md px-3 text-[13.5px] transition-colors",
                            active || isOpen ? "text-fg" : "text-fog hover:text-fg",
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
                            data-nav-child
                            onClick={() => (isOpen ? setPanel(null) : placePanel(group.label))}
                            className="-ml-2.5 flex h-9 cursor-pointer items-center pr-1.5 text-fog transition-colors hover:text-fg"
                          >
                            <ChevronDown className={cn("size-3.5 transition-transform duration-200", isOpen && "rotate-180")} />
                          </button>
                        ) : null}
                      </div>
                    </div>
                  );
                })}

                {/* One shared dropdown surface: it springs between groups and morphs its height. */}
                <AnimatePresence>
                  {panel && activeGroup?.children ? (
                    <motion.div
                      key="nav-panel"
                      role="menu"
                      aria-label={activeGroup.label}
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1, left: panel.left }}
                      exit={{ opacity: 0, y: 6, scale: 0.97, transition: { duration: 0.14, ease: "easeOut" } }}
                      transition={{
                        opacity: { duration: 0.18, ease: "easeOut" },
                        scale: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
                        y: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
                        left: instant ? { duration: 0 } : SPRING,
                      }}
                      style={{ width: PANEL_WIDTH, transformOrigin: "top center" }}
                      className="absolute top-full pt-2"
                      onMouseEnter={keepOpen}
                      onMouseLeave={scheduleClose}
                    >
                      <motion.div
                        layout
                        transition={MORPH}
                        className="overflow-hidden rounded-xl border border-line bg-panel p-1.5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)]"
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.div
                            key={activeGroup.label}
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.16, ease: "easeOut" }}
                          >
                            {activeGroup.children.map((child) => (
                              <Link
                                key={child.href + child.label}
                                href={child.href}
                                role="menuitem"
                                onClick={() => setPanel(null)}
                                className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-ghost"
                              >
                                <span className="min-w-0">
                                  <span className="block text-[13px] font-medium text-fg">{child.label}</span>
                                  <span className="block truncate text-[11.5px] text-fog">{child.meta}</span>
                                </span>
                                <ArrowUpRight className="size-3.5 shrink-0 text-fog/70" />
                              </Link>
                            ))}
                          </motion.div>
                        </AnimatePresence>
                      </motion.div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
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
        animate={{ y: open ? "0%" : "-100%" }}
        transition={{ duration: open ? 0.4 : 0.3, ease: EASE }}
        className={cn("fixed inset-0 z-40 overflow-hidden bg-canvas", open ? "pointer-events-auto" : "pointer-events-none")}
        style={{ willChange: "transform", visibility: open ? "visible" : "hidden", transition: "visibility 0s linear " + (open ? "0s" : "0.3s") }}
      >
        <div className="relative z-10 mx-auto flex h-full w-full max-w-[90rem] flex-col px-5 pt-24 pb-8 md:px-8 md:pt-28">
          <nav aria-label="Site menu" className="flex flex-1 flex-col justify-center">
            {MENU_LINKS.map((item, index) => (
              <div key={item.href} className="overflow-hidden border-b border-line">
                <motion.div
                  initial={false}
                  animate={{ y: open ? "0%" : "118%" }}
                  transition={{ duration: 0.5, ease: EASE, delay: open ? 0.08 + index * 0.04 : 0 }}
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
            transition={{ duration: 0.35, delay: open ? 0.2 : 0 }}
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
