"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { INTRO_DONE_EVENT, introAlreadyPlayed, markIntroPlayed } from "@/lib/intro";
import { getLenis } from "@/lib/scroll";

const EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

export function Preloader() {
  const [visible, setVisible] = useState(false);
  const [count, setCount] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (introAlreadyPlayed()) {
      window.dispatchEvent(new Event(INTRO_DONE_EVENT));
      return;
    }

    setVisible(true);
    getLenis()?.stop();

    const duration = reduce ? 150 : 1900;
    const start = performance.now();
    let frame = 0;
    let exitTimer = 0;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      markIntroPlayed();
      exitTimer = window.setTimeout(
        () => {
          setVisible(false);
          getLenis()?.start();
          window.dispatchEvent(new Event(INTRO_DONE_EVENT));
        },
        reduce ? 0 : 850,
      );
    };

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setCount(Math.round(progress * 100));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        finish();
      }
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(exitTimer);
      getLenis()?.start();
    };
  }, [reduce]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-canvas px-6 py-6 md:px-10 md:py-8"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.9, ease: EASE }}
          aria-live="polite"
          aria-label="Loading Aurelia Motorworks"
        >
          <div className="pointer-events-none absolute -top-40 left-1/2 h-[60vh] w-[80vw] -translate-x-1/2 rounded-full bg-grape/30 blur-[140px]" />

          <div className="relative flex items-start justify-between text-[11px] font-semibold tracking-[0.24em] text-fog uppercase">
            <span className="text-fg">Aurelia Motorworks</span>
            <span>Cars · Bikes · Parts</span>
          </div>

          <div className="relative flex flex-1 flex-col items-center justify-center gap-6 py-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-center"
            >
              <div className="text-gradient text-[clamp(2.6rem,8vw,6.5rem)] leading-none font-semibold tracking-[-0.055em]">
                Machines with a pulse.
              </div>
              <div className="mt-4 text-xs tracking-[0.32em] text-fog uppercase">
                Cars · Motorcycles · Parts
              </div>
            </motion.div>
          </div>

          <div className="relative">
            <div className="mb-5 flex items-end justify-between gap-6">
              <div className="flex items-start leading-none font-semibold tracking-[-0.06em] tabular-nums">
                <span className="text-[clamp(3.75rem,13vw,9.5rem)]">{count}</span>
                <span className="mt-2 ml-1 text-2xl text-accent md:mt-3 md:text-3xl">%</span>
              </div>
              <span className="mb-3 hidden text-xs tracking-[0.24em] text-fog uppercase sm:block">
                Warming the engines
              </span>
            </div>
            <div className="h-px w-full overflow-hidden bg-line-2">
              <motion.div
                className="h-full origin-left bg-gradient-to-r from-gold via-orchid to-grape"
                style={{ scaleX: count / 100 }}
              />
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
