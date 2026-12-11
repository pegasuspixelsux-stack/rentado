"use client";

import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ISODate, formatLong, formatMonth, fromISO, monthGrid, rangeIsFree, weekdays } from "@/lib/date";
import { easeOut, spring, tap } from "@/lib/motion";

export type Range = { from: ISODate | null; to: ISODate | null };

type Props = {
  id: string;
  today: ISODate;
  value: Range;
  onChange: (r: Range) => void;
  blocked?: Set<ISODate>;
};

const EMPTY = new Set<ISODate>();

export function nextRange(r: Range, d: ISODate, blocked: Set<ISODate>): Range {
  if (!r.from || r.to) return { from: d, to: null };
  if (d <= r.from) return { from: d, to: null };
  if (rangeIsFree(r.from, d, blocked)) return { from: r.from, to: d };
  return { from: d, to: null };
}

export function RangeCalendar({ id, today, value, onChange, blocked = EMPTY }: Props) {
  const start = fromISO(value.from ?? today);
  const [view, setView] = useState({ y: start.getFullYear(), m: start.getMonth(), dir: 0 });
  const [hover, setHover] = useState<ISODate | null>(null);

  const t = fromISO(today);
  const atFirstMonth = view.y === t.getFullYear() && view.m === t.getMonth();

  const shift = (dir: 1 | -1) =>
    setView((v) => {
      const d = new Date(v.y, v.m + dir, 1);
      return { y: d.getFullYear(), m: d.getMonth(), dir };
    });

  const { from, to } = value;
  const previewEnd = from && !to && hover && hover > from && rangeIsFree(from, hover, blocked) ? hover : null;
  const end = to ?? previewEnd;

  const cells = monthGrid(view.y, view.m);

  return (
    <LayoutGroup id={id}>
      <div className="select-none" data-testid="calendar">
        <div className="flex items-center justify-between pb-3">
          <motion.button
            type="button"
            whileTap={tap}
            onClick={() => shift(-1)}
            disabled={atFirstMonth}
            aria-label="Mes anterior"
            className="grid size-9 place-items-center rounded-full text-ink transition-colors hover:bg-grouped disabled:pointer-events-none disabled:text-ink-3/50"
          >
            <ChevronLeft className="size-[18px]" strokeWidth={1.5} />
          </motion.button>
          <div className="relative h-6 flex-1 overflow-hidden text-center">
            <AnimatePresence mode="popLayout" initial={false} custom={view.dir}>
              <motion.p
                key={`${view.y}-${view.m}`}
                custom={view.dir}
                variants={slide}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.36, ease: easeOut }}
                className="text-[15px] font-semibold"
                data-testid="calendar-month"
              >
                {formatMonth(view.y, view.m)}
              </motion.p>
            </AnimatePresence>
          </div>
          <motion.button
            type="button"
            whileTap={tap}
            onClick={() => shift(1)}
            aria-label="Mes siguiente"
            className="grid size-9 place-items-center rounded-full text-ink transition-colors hover:bg-grouped"
          >
            <ChevronRight className="size-[18px]" strokeWidth={1.5} />
          </motion.button>
        </div>

        <div className="grid grid-cols-7 pb-1 text-center text-[11px] font-medium text-ink-3">
          {weekdays.map((w) => (
            <span key={w} className="py-1">
              {w}
            </span>
          ))}
        </div>

        <div className="relative overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false} custom={view.dir}>
            <motion.div
              key={`${view.y}-${view.m}`}
              custom={view.dir}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.42, ease: easeOut }}
              className="grid grid-cols-7 gap-y-1"
              onMouseLeave={() => setHover(null)}
            >
              {cells.map((d, i) => {
                if (!d) return <span key={`pad-${i}`} className="h-11" />;
                const past = d < today;
                const isBlocked = blocked.has(d);
                const disabled = past || isBlocked;
                const isStart = d === from;
                const isEnd = d === to;
                const isPreviewEnd = d === previewEnd;
                const inRange = from && end ? d > from && d < end : false;
                const col = i % 7;
                const bandLeft = (inRange || ((isEnd || isPreviewEnd) && from)) && col !== 0;
                const bandRight = (inRange || (isStart && end)) && col !== 6;
                const preview = !to;

                return (
                  <div key={d} className="relative h-11">
                    {(bandLeft || bandRight || inRange) && (
                      <span
                        aria-hidden
                        className={[
                          "absolute inset-y-[3px]",
                          preview ? "bg-accent/[0.06]" : "bg-accent/10",
                          bandLeft ? "left-0" : "left-1/2",
                          bandRight ? "right-0" : "right-1/2",
                          inRange && col === 0 ? "rounded-l-full" : "",
                          inRange && col === 6 ? "rounded-r-full" : "",
                        ].join(" ")}
                      />
                    )}
                    <button
                      type="button"
                      data-date={d}
                      disabled={disabled}
                      aria-pressed={isStart || isEnd}
                      aria-label={`${formatLong(d)}${isBlocked ? ", no disponible" : ""}`}
                      onMouseEnter={() => setHover(d)}
                      onClick={() => onChange(nextRange(value, d, blocked))}
                      className={[
                        "tnum group relative mx-auto grid size-11 place-items-center rounded-full text-[15px] transition-colors duration-150",
                        isStart || isEnd
                          ? "font-semibold text-white"
                          : disabled
                            ? "text-ink-3/60"
                            : "text-ink hover:bg-grouped",
                        isBlocked && !past ? "line-through decoration-ink-3/70" : "",
                        isPreviewEnd ? "ring-1 ring-inset ring-accent/50" : "",
                      ].join(" ")}
                    >
                      {isStart && (
                        <motion.span
                          layoutId="cap-start"
                          transition={spring}
                          className="absolute inset-0 rounded-full bg-accent"
                        />
                      )}
                      {isEnd && (
                        <motion.span
                          layoutId="cap-end"
                          transition={spring}
                          className="absolute inset-0 rounded-full bg-accent"
                        />
                      )}
                      <span className="relative">{fromISO(d).getDate()}</span>
                    </button>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </LayoutGroup>
  );
}

const slide = {
  enter: (dir: number) => ({ x: dir * 28, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir * -28, opacity: 0 }),
};
