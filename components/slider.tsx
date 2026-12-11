"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { tap } from "@/lib/motion";

/**
 * Horizontal, scroll-snapping row. Native scrolling keeps touch momentum and
 * trackpad swipes physical; the arrow buttons page by one viewport of cards.
 */
export function Slider({
  title,
  subtitle,
  children,
  testId,
  itemClassName = "w-[78%] sm:w-[46%] lg:w-[calc((100%-64px)/3)]",
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode[];
  testId?: string;
  itemClassName?: string;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const page = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };

  return (
    <section className="pt-10 sm:pt-20" data-testid={testId} aria-label={title}>
      <div className="flex items-end justify-between gap-6 pb-6">
        <div className="min-w-0">
          <h2 className="display text-[28px] font-semibold md:text-[34px]">{title}</h2>
          {subtitle && <p className="pt-1 text-[17px] text-ink-2">{subtitle}</p>}
        </div>
        <div className="hidden shrink-0 gap-2 md:flex">
          <Arrow label="Anterior" disabled={edges.start} onClick={() => page(-1)}>
            <ChevronLeft className="size-[18px]" strokeWidth={1.5} />
          </Arrow>
          <Arrow label="Siguiente" disabled={edges.end} onClick={() => page(1)}>
            <ChevronRight className="size-[18px]" strokeWidth={1.5} />
          </Arrow>
        </div>
      </div>
      <ul
        ref={track}
        onScroll={measure}
        className="no-scrollbar -mx-3 sm:-mx-6 flex snap-x snap-mandatory scroll-px-3 sm:scroll-px-6 gap-4 sm:gap-8 overflow-x-auto px-3 sm:px-6 pb-2 md:-mx-12 md:scroll-px-12 md:px-12"
        data-testid={testId ? `${testId}-track` : undefined}
      >
        {children.map((child, i) => (
          <li key={i} className={`shrink-0 snap-start ${itemClassName}`}>
            {child}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Arrow({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      whileTap={tap}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-10 place-items-center rounded-full bg-grouped text-ink transition-colors hover:bg-[#e8e8ed] disabled:pointer-events-none disabled:text-ink-3/40"
    >
      {children}
    </motion.button>
  );
}
