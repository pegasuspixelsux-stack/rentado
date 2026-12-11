import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BedDouble, Bath, ChevronLeft, DoorOpen, Ruler, Users } from "lucide-react";
import { Amenities } from "@/components/amenities";
import { Booking } from "@/components/booking";
import { Gallery } from "@/components/gallery";
import { PropertyCard } from "@/components/property-card";
import { offerFor } from "@/data/offers";
import { SiteHeader } from "@/components/site-header";
import { Slider } from "@/components/slider";
import {
  currencyOf,
  getCity,
  getProperty,
  getZone,
  locationLabel,
  plural,
  properties,
  similarTo,
  specLine,
} from "@/lib/properties";

export function generateStaticParams() {
  return properties.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/property/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProperty(slug);
  return p ? { title: `${p.title} · ${locationLabel(p)} — Rentado`, description: p.summary } : {};
}

export default function PropertyPage({ params }: PageProps<"/property/[slug]">) {
  return (
    <>
      <PropertyHeader />
      <Suspense fallback={<PropertySkeleton />}>
        {params.then(({ slug }) => (
          <PropertyBody slug={slug} />
        ))}
      </Suspense>
    </>
  );
}

function PropertyHeader() {
  return (
    <SiteHeader>
      <div className="-mx-3 sm:-mx-6 flex h-11 items-center px-3 sm:px-6 shadow-[inset_0_0.5px_0_rgba(255,255,255,0.1)] md:-mx-12 md:px-12">
        <Link
          href="/"
          className="-ml-2 flex items-center gap-1 rounded-full px-2 py-1 text-[15px] text-white/80 transition-colors hover:text-white"
          data-testid="back-link"
        >
          <ChevronLeft className="size-[18px]" strokeWidth={1.5} />
          Alojamientos
        </Link>
      </div>
    </SiteHeader>
  );
}

/** Quiet placeholder with the page's real geometry, so nothing shifts when content streams in. */
function PropertySkeleton() {
  return (
    <main
      className="mx-auto w-full max-w-[1280px] flex-1 px-3 sm:px-6 pt-4 sm:pt-8 md:px-12 md:pt-12"
      aria-busy="true"
    >
      <div className="h-5 w-40 rounded-full bg-grouped" />
      <div className="mt-3 h-10 w-2/3 max-w-[520px] rounded-[14px] bg-grouped md:h-12" />
      <div className="mt-6 aspect-[4/3] rounded-[20px] bg-grouped md:mt-8 md:aspect-[2/1]" />
    </main>
  );
}

function PropertyBody({ slug }: { slug: string }) {
  const p = getProperty(slug);
  if (!p) notFound();
  const zone = getZone(p.citySlug, p.zoneSlug);
  const city = getCity(p.citySlug);
  const similar = similarTo(p);

  const specs = [
    { icon: Users, label: plural(p.guests, "huésped", "huéspedes") },
    { icon: DoorOpen, label: plural(p.bedrooms, "dormitorio", "dormitorios") },
    { icon: BedDouble, label: plural(p.beds, "cama", "camas") },
    { icon: Bath, label: plural(p.baths, "baño", "baños") },
    { icon: Ruler, label: `${p.size} m²` },
  ];

  return (
    <>
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-3 sm:px-6 pb-8 sm:pb-16 pt-4 sm:pt-8 md:px-12 md:pt-12 lg:pb-24">
        <div className="pb-6 md:pb-8">
          <p className="text-[15px] text-ink-2">{locationLabel(p)}</p>
          <h1 className="display pt-1 text-[32px] font-semibold md:text-[48px]">{p.title}</h1>
        </div>

        <Gallery photos={p.photos} title={p.title} />

        <div className="grid grid-cols-1 gap-8 sm:gap-16 pt-6 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:pt-16">
          <article className="min-w-0">
            <p className="tnum text-[15px] text-ink-2">{specLine(p)}</p>
            <p className="display max-w-[30ch] pt-3 text-[24px] font-semibold md:text-[28px]">{p.summary}</p>

            <div className="flex flex-col gap-4 pt-4 sm:pt-8 text-[17px] leading-relaxed text-ink-2">
              {p.description.map((d) => (
                <p key={d} className="max-w-[62ch]">
                  {d}
                </p>
              ))}
            </div>

            <Section title="El espacio">
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                {specs.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex flex-col gap-3 rounded-[14px] bg-grouped p-4">
                    <Icon className="size-5 text-ink" strokeWidth={1.5} aria-hidden />
                    <span className="tnum text-[15px] font-medium">{label}</span>
                  </li>
                ))}
              </ul>
            </Section>

            <Section title="Lo que ofrece">
              <Amenities items={p.amenities} />
            </Section>

            {zone && city && (
              <Section title={`Sobre ${zone.name}`}>
                <p className="max-w-[62ch] text-[17px] leading-relaxed text-ink-2" data-testid="zone-about">
                  {zone.description}
                </p>
                <p className="pt-3 text-[13px] text-ink-3">
                  {city.name}, {city.country}
                </p>
              </Section>
            )}

            <Section title="Llegada y salida">
              <dl className="grid grid-cols-2 gap-3 sm:max-w-md">
                <div className="rounded-[14px] bg-grouped p-4">
                  <dt className="text-[13px] text-ink-2">Llegada</dt>
                  <dd className="tnum pt-1 text-[17px] font-semibold">Desde las {p.checkIn}</dd>
                </div>
                <div className="rounded-[14px] bg-grouped p-4">
                  <dt className="text-[13px] text-ink-2">Salida</dt>
                  <dd className="tnum pt-1 text-[17px] font-semibold">Antes de las {p.checkOut}</dd>
                </div>
              </dl>
            </Section>
          </article>

          <Booking
            property={{
              slug: p.slug,
              title: p.title,
              location: locationLabel(p),
              photo: p.photos[0],
              price: p.price,
              cleaning: p.cleaning,
              currency: currencyOf(p),
              offer: offerFor(p.slug),
              maxGuests: p.guests,
              blocked: p.blocked,
              checkIn: p.checkIn,
              checkOut: p.checkOut,
            }}
          />
        </div>

        <Slider
          title="Alojamientos similares"
          subtitle={`Otras opciones en ${city?.name ?? "la zona"} y alrededores.`}
          testId="similar"
        >
          {similar.map((o) => (
            <PropertyCard key={o.slug} property={o} nights={0} />
          ))}
        </Slider>
      </main>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="hairline-t mt-6 sm:mt-12 pt-5 sm:pt-10">
      <h2 className="display pb-6 text-[22px] font-semibold">{title}</h2>
      {children}
    </section>
  );
}
