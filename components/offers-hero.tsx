"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { offers } from "@/data/offers";
import { money } from "@/lib/date";
import { currencyOf, getProperty } from "@/lib/properties";
import { easeOut, spring, tap } from "@/lib/motion";

const slides = offers.flatMap((o) => {
  const p = getProperty(o.propertySlug);
  return p ? [{ offer: o, property: p }] : [];
});

const INTERVAL = 6000;

export function OffersHero() {
  const [[index, dir], setState] = useState<[number, number]>([0, 0]);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  const go = useCallback((d: 1 | -1) => {
    setState(([i]) => [(i + d + slides.length) % slides.length, d]);
  }, []);

  // Auto-advance; pauses on hover/focus and when the user prefers reduced motion.
  useEffect(() => {
    if (paused || reduce) return;
    const t = setTimeout(() => go(1), INTERVAL);
    return () => clearTimeout(t);
  }, [index, paused, reduce, go]);

  const { offer, property: p } = slides[index];
  const fmt = money(currencyOf(p));
  const offerPrice = Math.round(p.price * (1 - offer.percent / 100));

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Ofertas especiales"
      className="relative overflow-hidden rounded-[20px] bg-grouped"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      data-testid="offers-hero"
    >
      <div className="relative h-[420px] sm:h-[360px] lg:h-[400px]">
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={index}
            custom={dir}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: easeOut }}
            className="absolute inset-0"
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.12}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60 || info.velocity.x < -400) go(1);
              else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
            }}
          >
            <Image
              src={p.photos[0].src}
              alt={p.photos[0].alt}
              fill
              preload={index === 0}
              loading={index === 0 ? "eager" : "lazy"}
              sizes="(min-width: 1280px) 1184px, 100vw"
              className="pointer-events-none object-cover"
              draggable={false}
            />
          </motion.div>
        </AnimatePresence>

        {/* Corner scrim: darkens only the bottom-left, where the copy sits */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(130%_110%_at_0%_100%,rgba(0,0,0,0.72)_0%,rgba(0,0,0,0.4)_38%,rgba(0,0,0,0)_68%)]"
        />
        <div className="pointer-events-none absolute inset-x-6 bottom-6 sm:right-auto sm:w-[440px] md:bottom-8 md:left-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.32, ease: easeOut }}
              className="text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.25)]"
              aria-live="polite"
              data-testid="offer-slide"
            >
              <p className="text-[13px] font-semibold text-white">
                Oferta especial · <span className="tnum">−{offer.percent}%</span>
              </p>
              <p className="pt-0.5 text-[13px] text-white/75">{offer.eyebrow}</p>
              <h2 className="display pt-2 text-[26px] font-semibold md:text-[34px]">{offer.title}</h2>
              <p className="pt-1 text-[15px] text-white/85">{offer.copy}</p>
              <div className="flex items-center gap-5 pt-4">
                <p className="tnum text-[15px]">
                  <span className="text-[13px] text-white/60 line-through">{fmt(p.price)}</span>{" "}
                  <span className="font-semibold">{fmt(offerPrice)}</span>
                  <span className="text-[13px] text-white/75"> /noche</span>
                </p>
                <motion.div whileTap={tap}>
                  <Link
                    href={`/property/${p.slug}`}
                    className="pointer-events-auto block rounded-full bg-white px-4 py-2 text-[15px] font-medium text-ink [text-shadow:none] transition-colors hover:bg-white/90"
                    data-testid="offer-cta"
                  >
                    Ver oferta
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Controls */}
        <div className="absolute right-4 top-4 flex items-center gap-2 md:right-6 md:top-6">
          <HeroArrow label="Oferta anterior" onClick={() => go(-1)}>
            <ChevronLeft className="size-[18px]" strokeWidth={1.5} />
          </HeroArrow>
          <HeroArrow label="Oferta siguiente" onClick={() => go(1)}>
            <ChevronRight className="size-[18px]" strokeWidth={1.5} />
          </HeroArrow>
        </div>
        <LayoutGroup id="offer-dots">
          <div
            className="material absolute bottom-6 right-6 hidden items-center gap-1.5 rounded-full px-2.5 py-2 sm:flex md:bottom-8 md:right-8"
            role="tablist"
            aria-label="Elegir oferta"
          >
            {slides.map((s, i) => (
              <button
                key={s.offer.propertySlug}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Oferta ${i + 1} de ${slides.length}`}
                onClick={() => setState([i, i > index ? 1 : -1])}
                className="relative grid h-2 w-2 place-items-center"
                data-testid="offer-dot"
              >
                <span className="absolute inset-0 rounded-full bg-black/20" />
                {i === index && (
                  <motion.span
                    layoutId="offer-dot"
                    transition={spring}
                    className="absolute inset-0 rounded-full bg-ink"
                  />
                )}
              </button>
            ))}
          </div>
        </LayoutGroup>
        <p className="tnum sr-only" data-testid="offer-index">
          {index + 1} / {slides.length}
        </p>
      </div>
    </section>
  );
}

function HeroArrow({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      whileTap={tap}
      onClick={onClick}
      aria-label={label}
      className="material grid size-10 place-items-center rounded-full text-ink shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)]"
    >
      {children}
    </motion.button>
  );
}
