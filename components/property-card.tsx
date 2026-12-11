"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { money } from "@/lib/date";
import { type Property, currencyOf, locationLabel, specLine } from "@/lib/properties";
import { tap } from "@/lib/motion";

export function PropertyCard({
  property: p,
  nights,
  eager,
}: {
  property: Property;
  nights: number;
  eager?: boolean;
}) {
  return (
    <motion.div whileTap={tap}>
      <Link
        href={`/property/${p.slug}`}
        className="group block rounded-[20px] outline-offset-4"
        data-testid="property-card"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-grouped">
          <Image
            src={p.photos[0].src}
            alt={p.photos[0].alt}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            loading={eager ? "eager" : "lazy"}
            preload={eager}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        </div>
        <div className="px-1 pt-4">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="min-w-0 truncate text-[17px] font-semibold leading-snug">{p.title}</h3>
            <p className="tnum shrink-0 text-[17px] font-semibold">
              {money(currencyOf(p))(p.price)}
              <span className="text-[13px] font-normal text-ink-2"> /noche</span>
            </p>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <p className="min-w-0 truncate text-[15px] text-ink-2">{locationLabel(p)}</p>
            {nights > 0 && (
              <p className="tnum shrink-0 text-[13px] text-ink-2">
                {money(currencyOf(p))(p.price * nights + p.cleaning)} total
              </p>
            )}
          </div>
          <p className="tnum pt-1 text-[13px] text-ink-3">{specLine(p)}</p>
        </div>
      </Link>
    </motion.div>
  );
}
