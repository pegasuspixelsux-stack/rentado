import type { Metadata } from "next";
import { InfoPage } from "@/components/site-header";
import { cities } from "@/data/locations";
import { plural, properties } from "@/lib/properties";

export const metadata: Metadata = { title: "Zonas — Rentado" };

export default function ZonesPage() {
  return (
    <InfoPage eyebrow="Destinos" title="Zonas">
      {cities.map((city) => (
        <section key={city.slug} className="pt-6">
          <h2 className="display text-[22px] font-semibold text-ink">
            {city.name} <span className="text-[15px] font-normal text-ink-3">{city.country}</span>
          </h2>
          <ul className="flex flex-col pt-2">
            {city.zones.map((z) => {
              const n = properties.filter((p) => p.citySlug === city.slug && p.zoneSlug === z.slug).length;
              return (
                <li key={z.slug} className="hairline-b py-4">
                  <p className="flex justify-between gap-4 font-semibold text-ink">
                    {z.name}
                    <span className="tnum text-[13px] font-normal text-ink-2">
                      {n ? plural(n, "alojamiento", "alojamientos") : "Próximamente"}
                    </span>
                  </p>
                  <p className="pt-1 text-[15px]">{z.description}</p>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </InfoPage>
  );
}
