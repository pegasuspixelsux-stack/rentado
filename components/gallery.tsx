"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Grid2x2, X } from "lucide-react";
import { easeOut, tap } from "@/lib/motion";

type Photo = { src: string; alt: string };

export function Gallery({ photos, title }: { photos: Photo[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const [dir, setDir] = useState(0);

  const open = (i: number) => {
    setDir(0);
    setIndex(i);
  };
  const close = useCallback(() => setIndex(null), []);
  const go = useCallback(
    (d: 1 | -1) => {
      setDir(d);
      setIndex((i) => (i === null ? i : (i + d + photos.length) % photos.length));
    },
    [photos.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [index, close, go]);

  return (
    <>
      <div className="relative" data-testid="gallery">
        {/* Mobile: one full-bleed hero; desktop: 5-photo bento */}
        <div className="grid grid-cols-1 gap-2 overflow-hidden rounded-[20px] md:aspect-[2/1] md:grid-cols-4 md:grid-rows-2">
          {photos.slice(0, 5).map((p, i) => (
            <motion.button
              key={p.src}
              type="button"
              whileTap={tap}
              onClick={() => open(i)}
              aria-label={`Ver foto ${i + 1} de ${photos.length}: ${p.alt}`}
              className={`group relative overflow-hidden bg-grouped ${
                i === 0 ? "aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto" : "hidden md:block"
              }`}
            >
              <Image
                src={p.src}
                alt={p.alt}
                fill
                preload={i === 0}
                loading={i === 0 ? "eager" : "lazy"}
                sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "25vw"}
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
            </motion.button>
          ))}
        </div>
        <motion.button
          type="button"
          whileTap={tap}
          onClick={() => open(0)}
          className="material absolute bottom-4 right-4 flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium shadow-[0_0_0_0.5px_rgba(0,0,0,0.08)]"
          data-testid="open-lightbox"
        >
          <Grid2x2 className="size-4" strokeWidth={1.5} />
          <span className="tnum">Ver las {photos.length} fotos</span>
        </motion.button>
      </div>

      <AnimatePresence>
        {index !== null && (
          <motion.div
            key="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`Fotos de ${title}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: easeOut }}
            className="fixed inset-0 z-[100] flex flex-col bg-white/90 backdrop-blur-2xl"
            data-testid="lightbox"
          >
            <div className="flex items-center justify-between px-4 py-3 md:px-8">
              <motion.button
                type="button"
                whileTap={tap}
                onClick={close}
                aria-label="Cerrar"
                className="grid size-10 place-items-center rounded-full bg-grouped"
                data-testid="lightbox-close"
                autoFocus
              >
                <X className="size-[18px]" strokeWidth={1.5} />
              </motion.button>
              <p className="tnum text-[13px] font-medium text-ink-2" data-testid="lightbox-counter">
                {index + 1} / {photos.length}
              </p>
              <span className="size-10" />
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 md:px-24 md:pb-10">
              <motion.div
                initial={{ scale: 0.96 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.96 }}
                transition={{ duration: 0.36, ease: easeOut }}
                className="relative h-full w-full overflow-hidden"
              >
                <AnimatePresence initial={false} custom={dir} mode="popLayout">
                  <motion.div
                    key={index}
                    custom={dir}
                    initial={{ opacity: 0, x: dir * 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: dir * -40 }}
                    transition={{ duration: 0.4, ease: easeOut }}
                    className="absolute inset-0"
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.2}
                    onDragEnd={(_, info) => {
                      const v = info.velocity.x;
                      const off = info.offset.x;
                      if (off < -60 || v < -400) go(1);
                      else if (off > 60 || v > 400) go(-1);
                    }}
                  >
                    <Image
                      src={photos[index].src}
                      alt={photos[index].alt}
                      fill
                      sizes="100vw"
                      className="pointer-events-none rounded-[14px] object-contain"
                      draggable={false}
                    />
                  </motion.div>
                </AnimatePresence>
              </motion.div>

              <NavButton side="left" onClick={() => go(-1)} />
              <NavButton side="right" onClick={() => go(1)} />
            </div>
            <p className="px-3 sm:px-6 pb-6 text-center text-[13px] text-ink-2">{photos[index].alt}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function NavButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <motion.button
      type="button"
      whileTap={tap}
      onClick={onClick}
      aria-label={side === "left" ? "Foto anterior" : "Foto siguiente"}
      className={`absolute top-1/2 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-grouped transition-colors hover:bg-[#e8e8ed] md:grid ${
        side === "left" ? "left-8" : "right-8"
      }`}
    >
      <Icon className="size-5" strokeWidth={1.5} />
    </motion.button>
  );
}
