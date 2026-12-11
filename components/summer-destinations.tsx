"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { getCity, getZone, summerHighlights } from "@/data/locations";
import { plural, properties } from "@/lib/properties";
import { tap } from "@/lib/motion";
import { Slider } from "./slider";

const destinations = summerHighlights.flatMap(({ citySlug, zoneSlug }) => {
  const city = getCity(citySlug);
  const zone = getZone(citySlug, zoneSlug);
  if (!city || !zone) return [];
  const listings = properties.filter((p) => p.citySlug === citySlug && p.zoneSlug === zoneSlug);
  const image = listings[0]?.photos[0] ?? (zone.image ? { src: zone.image, alt: zone.name } : null);
  if (!image) return [];
  return [{ city, zone, image, count: listings.length }];
});

export function SummerDestinations({ onPick }: { onPick: (citySlug: string, zoneSlug: string) => void }) {
  return (
    <Slider
      title="Destinos de verano"
      subtitle="Los lugares más buscados para esta temporada."
      testId="summer"
      itemClassName="w-[64%] sm:w-[38%] lg:w-[calc((100%-96px)/4)]"
    >
      {destinations.map(({ city, zone, image, count }) => (
        <motion.button
          key={zone.slug}
          type="button"
          whileTap={tap}
          onClick={() => onPick(city.slug, zone.slug)}
          className="group block w-full text-left"
          data-testid="destination-card"
          aria-label={`Ver alojamientos en ${zone.name}, ${city.name}`}
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-grouped">
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 38vw, 64vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            />
          </div>
          <div className="px-1 pt-3">
            <p className="text-[17px] font-semibold">{zone.name}</p>
            <p className="tnum text-[13px] text-ink-2">
              {city.name}, {city.country} ·{" "}
              {count ? plural(count, "alojamiento", "alojamientos") : "Próximamente"}
            </p>
          </div>
        </motion.button>
      ))}
    </Slider>
  );
}
