"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const;

const LINEUP = [
  { src: "/images/cut-tent.webp", alt: "White marquee tent with arched windows", w: 899, h: 377, cls: "w-[52%] md:w-[46%]" },
  { src: "/images/cut-fridge.webp", alt: "Mobile fridge trailer", w: 997, h: 719, cls: "w-[31%] md:w-[29%]" },
  { src: "/images/cut-chairs.webp", alt: "Stacked black event chairs", w: 656, h: 850, cls: "w-[12%] md:w-[11%]" },
];

export function Hero() {
  const reduced = useReducedMotion();
  const enter = (delay: number, y = 28) => ({
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: reduced ? { duration: 0 } : { duration: 1, delay, ease: EASE },
  });
  return (
    <section className="overflow-hidden bg-white pt-16 md:pt-24">
      <div className="wrap text-center">
        <motion.h1 data-reveal {...enter(0)} className="mx-auto max-w-[14ch] text-balance font-display-lg text-display-lg">
          Everything your event runs on.
        </motion.h1>
        <motion.p data-reveal {...enter(0.1)} className="mx-auto mt-6 max-w-[34ch] text-balance text-xl leading-snug text-on-surface-variant md:text-2xl">
          Fridges, kitchens, toilets, tents and seating. Delivered, set up and collected across Gauteng.
        </motion.p>
        <motion.div data-reveal {...enter(0.2)} className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/book" className="btn-primary">Check your dates</Link>
          <Link href="#equipment" className="btn-secondary">See the equipment</Link>
        </motion.div>
      </div>
      <div className="mx-auto mt-14 max-w-[1240px] px-4 md:mt-20">
        <div className="flex items-end justify-between">
          {LINEUP.map((p, i) => (
            <motion.div key={p.src} data-reveal {...enter(0.35 + i * 0.12, 48)} className={p.cls}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt={p.alt} width={p.w} height={p.h} className="block h-auto w-full" />
            </motion.div>
          ))}
        </div>
      </div>
      {/* The trailers' amber contour tape, used as the ground they stand on. */}
      <motion.div
        aria-hidden className="h-[5px] origin-left bg-signal md:h-[7px]"
        initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
        transition={reduced ? { duration: 0 } : { duration: 1.4, delay: 0.3, ease: EASE }}
      />
    </section>
  );
}
