import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const explore = [
  { href: "/inventory", label: "All inventory" },
  { href: "/inventory?type=CAR", label: "Cars" },
  { href: "/inventory?type=BIKE", label: "Motorcycles" },
  { href: "/inventory?type=PART", label: "Parts & gear" },
  { href: "/account", label: "Your account" },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-canvas">
      <div className="pointer-events-none absolute -top-40 right-0 size-[30rem] rounded-full bg-grape/20 blur-[140px]" />
      <div className="container-x relative pt-20 pb-8">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_0.8fr_0.9fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="relative flex size-8 items-center justify-center">
                <span className="absolute inset-0 rotate-45 rounded-[9px] border border-gold/70" />
                <span className="size-1.5 rounded-full bg-gold" />
              </span>
              <span className="text-[15px] leading-none font-semibold tracking-[-0.02em]">
                AURELIA
                <span className="mt-1 block text-[8px] font-medium tracking-[0.34em] text-fog">MOTORWORKS</span>
              </span>
            </Link>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-fog">
              Cars, motorcycles and parts, all in one place. Explore every angle, reserve online with Google, and we
              handle the rest.
            </p>
            <div className="mt-7 flex flex-wrap gap-2 text-[10px] font-semibold tracking-[0.18em] text-fg/75 uppercase">
              <span className="rounded-md border border-line bg-ghost px-3 py-1.5">12-mo warranty</span>
              <span className="rounded-md border border-line bg-ghost px-3 py-1.5">Nationwide delivery</span>
              <span className="rounded-md border border-line bg-ghost px-3 py-1.5">48-hour dispatch</span>
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold tracking-[0.24em] text-accent uppercase">Explore</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {explore.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="group inline-flex items-center gap-1.5 text-fog transition hover:text-fg">
                    {item.label}
                    <ArrowUpRight className="size-3.5 -translate-x-1 opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold tracking-[0.24em] text-accent uppercase">How to buy</h3>
            <ol className="mt-5 space-y-3 text-sm text-fog">
              <li className="flex gap-3"><span className="text-[11px] font-semibold text-accent tabular-nums">01</span> Sign in with Google</li>
              <li className="flex gap-3"><span className="text-[11px] font-semibold text-accent tabular-nums">02</span> Reserve online or book a viewing</li>
              <li className="flex gap-3"><span className="text-[11px] font-semibold text-accent tabular-nums">03</span> Confirm and pay after we reply</li>
              <li className="flex gap-3"><span className="text-[11px] font-semibold text-accent tabular-nums">04</span> Delivery in 48 hours</li>
            </ol>
          </div>
        </div>

        <div
          aria-hidden
          className="text-stroke mt-16 leading-[0.78] font-semibold tracking-[-0.07em] select-none text-[clamp(4.5rem,19vw,17rem)]"
        >
          AURELIA
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-line pt-6 text-[11px] text-fog md:flex-row md:items-center">
          <span>© {new Date().getFullYear()} Aurelia Motorworks. All rights reserved.</span>
          <span className="tracking-[0.2em] uppercase">Cars · Motorcycles · Parts</span>
          <a href="#top" className="hover-line self-start text-fg md:self-auto">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
