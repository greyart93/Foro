"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight, Gauge, Zap } from "lucide-react";
import { FadeIn, SplitWords } from "@/components/site/motion";
import { RotatingBadge } from "@/components/site/rotating-badge";
import { SmartImage } from "@/components/site/smart-image";
import { INTRO_DONE_EVENT, introAlreadyPlayed } from "@/lib/intro";
import { TYPE_LABEL, formatPrice } from "@/lib/utils";
import type { ListingDTO } from "@/lib/types";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function Hero({ featured, total }: { featured: ListingDTO | null; total: number }) {
  const [ready, setReady] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (introAlreadyPlayed()) {
      setReady(true);
      return;
    }
    const onDone = () => setReady(true);
    window.addEventListener(INTRO_DONE_EVENT, onDone);
    const fallback = window.setTimeout(() => setReady(true), 4500);
    return () => {
      window.removeEventListener(INTRO_DONE_EVENT, onDone);
      window.clearTimeout(fallback);
    };
  }, []);

  // Scroll parallax: the frame drifts up, the headline drifts down and fades.
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const frameY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -44]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 44]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.35]);

  // Pointer parallax inside the frame.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const springX = useSpring(px, { stiffness: 90, damping: 20, mass: 0.6 });
  const springY = useSpring(py, { stiffness: 90, damping: 20, mass: 0.6 });
  const mediaX = useTransform(springX, (value) => `${reduce ? 0 : value * -1.8}%`);
  const mediaY = useTransform(springY, (value) => `${reduce ? 0 : value * -1.8}%`);

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set(((event.clientX - rect.left) / rect.width - 0.5) * 2);
    py.set(((event.clientY - rect.top) / rect.height - 0.5) * 2);
  }

  function handlePointerLeave() {
    px.set(0);
    py.set(0);
  }

  const stats = [
    { value: String(total), label: "In stock now" },
    { value: "12 mo", label: "Aurelia warranty" },
    { value: "48 h", label: "Delivery" },
  ];

  return (
    <section ref={sectionRef} id="top" className="relative isolate overflow-hidden bg-cream text-ink">
      <div className="container-x relative flex min-h-svh flex-col pt-24 md:pt-28">
        {/* Top ledger strip */}
        <FadeIn ready={ready} delay={0.05} className="flex items-center justify-between gap-4 border-b border-ink/15 py-3.5 text-[10px] font-semibold tracking-[0.2em] text-ink/55 uppercase">
          <span>Aurelia Motorworks</span>
          <span className="hidden sm:inline">New stock every week</span>
          <span className="text-plum">Cars · Motorcycles · Parts</span>
        </FadeIn>

        <div className="grid flex-1 items-center gap-12 py-10 lg:grid-cols-12 lg:gap-10 lg:py-9">
          {/* Headline column */}
          <motion.div style={{ y: textY, opacity: textOpacity }} className="relative z-10 lg:col-span-6 xl:col-span-7">
            <FadeIn ready={ready} delay={0.1}>
              <span className="eyebrow-dark">The 2026 collection</span>
            </FadeIn>

            <h1
              aria-label="Machines with a pulse."
              className="mt-5 text-[clamp(3.1rem,7.4vw,7rem)] leading-[0.84] font-semibold tracking-[-0.065em] text-ink"
            >
              <SplitWords as="span" text="Machines" ready={ready} delay={0.15} className="block" />
              <SplitWords as="span" text="with a" ready={ready} delay={0.27} className="block" />
              <SplitWords as="span" text="pulse." ready={ready} delay={0.39} className="block text-plum" />
            </h1>

            <FadeIn ready={ready} delay={0.6} className="mt-7">
              <p className="max-w-md text-base leading-relaxed text-ink/65 md:text-lg">
                Cars, motorcycles and parts. Drag to explore every angle, zoom into the details, and reserve with your
                Google account.
              </p>
            </FadeIn>

            <FadeIn ready={ready} delay={0.7} className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/inventory"
                className="group inline-flex h-14 items-center gap-3 rounded-none bg-ink px-7 text-sm font-semibold text-cream transition-colors duration-300 hover:bg-plum"
              >
                Explore {total > 0 ? `${total} in stock` : "inventory"}
                <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link
                href="#how"
                className="group inline-flex h-14 items-center gap-3 rounded-none border border-ink/25 px-7 text-sm font-semibold text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-cream"
              >
                How it works
                <ArrowDown className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" />
              </Link>
            </FadeIn>
          </motion.div>

          {/* Spotlight frame */}
          {featured ? (
            <motion.div style={{ y: frameY }} className="relative lg:col-span-6 xl:col-span-5">
              <div aria-hidden className="absolute -right-4 -bottom-4 hidden h-full w-full bg-gold sm:block" />

              <motion.div
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                initial={{ opacity: 0, y: 56 }}
                animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 56 }}
                transition={{ duration: 1.1, delay: 0.55, ease: EASE }}
                className="group relative z-10 border border-ink/15 bg-ink"
              >
                <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/10] lg:aspect-[5/4]">
                  <motion.div style={{ x: mediaX, y: mediaY }} className="absolute inset-[-3%]">
                    <SmartImage
                      src={featured.images[0]}
                      alt={`${featured.title} — ${featured.tagline}`}
                      priority
                      sizes="(min-width: 1024px) 42vw, 100vw"
                      className="object-cover object-center transition-transform duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                    />
                  </motion.div>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/65 via-transparent to-ink/25" />

                  <div className="absolute top-4 left-4 md:top-5 md:left-5">
                    <span className="inline-flex items-center gap-2 bg-cream px-3.5 py-2 text-[10px] font-semibold tracking-[0.2em] text-ink uppercase">
                      <span className="size-1.5 rounded-full bg-plum" />
                      This week&apos;s spotlight
                    </span>
                  </div>

                  <div className="absolute top-4 right-4 hidden flex-col gap-2 sm:flex md:top-5 md:right-5">
                    {featured.power ? (
                      <div className="flex items-center gap-2.5 bg-ink/80 px-3.5 py-2.5 text-cream backdrop-blur">
                        <Zap className="size-3.5 text-gold" />
                        <div>
                          <div className="text-[9px] tracking-[0.18em] text-fog uppercase">Power</div>
                          <div className="text-sm font-semibold">{featured.power}</div>
                        </div>
                      </div>
                    ) : null}
                    {featured.zeroToSixty ? (
                      <div className="flex items-center gap-2.5 bg-ink/80 px-3.5 py-2.5 text-cream backdrop-blur">
                        <Gauge className="size-3.5 text-gold" />
                        <div>
                          <div className="text-[9px] tracking-[0.18em] text-fog uppercase">0–60 mph</div>
                          <div className="text-sm font-semibold">{featured.zeroToSixty}</div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Ink caption plate */}
                <div className="flex items-end justify-between gap-5 border-t border-cream/10 bg-ink px-5 py-4 text-cream md:px-6">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold tracking-[0.2em] uppercase">
                      <span className="text-gold">{TYPE_LABEL[featured.type]}</span>
                      <span className="text-fog">/</span>
                      <span className="text-mist/70">{featured.category}</span>
                    </div>
                    <h2 className="mt-1.5 text-2xl leading-none font-semibold tracking-[-0.045em] md:text-3xl">
                      {featured.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-1 hidden text-sm text-fog sm:block">{featured.tagline}</p>
                    <div className="mt-2.5 flex flex-wrap items-baseline gap-x-3">
                      <span className="text-xl font-semibold tracking-[-0.02em] text-gold tabular-nums md:text-2xl">
                        {formatPrice(featured.price)}
                      </span>
                      {featured.compareAtPrice ? (
                        <span className="text-sm text-fog line-through tabular-nums">
                          {formatPrice(featured.compareAtPrice)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <Link
                    href={`/inventory/${featured.slug}`}
                    aria-label={`Explore the ${featured.title}`}
                    className="flex size-14 shrink-0 items-center justify-center bg-gold text-ink transition-colors duration-300 hover:bg-cream"
                  >
                    <ArrowUpRight className="size-5" />
                  </Link>
                </div>
              </motion.div>

              <div className="pointer-events-none absolute top-1/2 -left-10 z-20 hidden size-28 -translate-y-1/2 items-center justify-center rounded-full bg-cream lg:flex">
                <RotatingBadge className="size-24 text-plum" />
              </div>
            </motion.div>
          ) : null}
        </div>

        {/* Bottom ledger strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.9, delay: 1, ease: EASE }}
          className="flex flex-col gap-5 border-t border-ink/15 py-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <dl className="grid grid-cols-3 gap-x-8 sm:gap-x-14">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd className="text-xl font-semibold tracking-[-0.03em] text-ink tabular-nums md:text-2xl">
                  {stat.value}
                </dd>
                <dd className="mt-1 text-[10px] font-medium tracking-[0.18em] text-ink/55 uppercase">{stat.label}</dd>
              </div>
            ))}
          </dl>

          <div className="hidden items-center gap-3 text-[10px] font-semibold tracking-[0.24em] text-ink/55 uppercase lg:flex">
            <ArrowDown className="size-4 animate-bounce text-plum" /> Scroll to explore
          </div>
        </motion.div>
      </div>
    </section>
  );
}
