"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { CalendarDays, ChevronLeft, ChevronRight, Compass, ConciergeBell, MapPin, Users } from "lucide-react";
import { blockedSet, formatShort, nightsBetween, rangeIsFree, useToday } from "@/lib/date";
import { cities, plural, properties } from "@/lib/properties";
import { easeOut, spring, tap } from "@/lib/motion";
import { loadTrip, saveTrip } from "@/lib/trip";
import { RangeCalendar, type Range } from "./range-calendar";
import { GuestStepper } from "./guest-stepper";
import { PropertyCard } from "./property-card";
import { Wordmark } from "./brand";
import { SummerDestinations } from "./summer-destinations";
import { OffersHero } from "./offers-hero";
import { type Category, CategoryNav, SignInLink, categories, loadCategory } from "./site-nav";

type Panel = "zone" | "dates" | "guests" | null;
const PAGE_SIZE = 12; // 4 rows of 3 on desktop
/** Only one department today: the city switch hides itself until a second one is added. */
const SINGLE_CITY = cities.length === 1;
const ALL = "all";

export function Catalog() {
  const today = useToday();
  const [city, setCity] = useState<string>(ALL);
  const [zone, setZone] = useState<string>(ALL);
  const [range, setRange] = useState<Range>({ from: null, to: null });
  const [guests, setGuests] = useState(1);
  const [panel, setPanel] = useState<Panel>(null);
  const [category, setCategory] = useState<Category>("todos");
  const comingSoon = category === "experiencias" || category === "servicios";
  const barRef = useRef<HTMLDivElement>(null);
  const hydrated = useRef(false);

  // Restore the trip being planned in this tab.
  useEffect(() => {
    if (!today || hydrated.current) return;
    hydrated.current = true;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time restore from sessionStorage */
    const cat = loadCategory();
    if (cat) setCategory(cat);
    const trip = loadTrip();
    if (!trip) return;
    if (trip.from && trip.from >= today) setRange({ from: trip.from, to: trip.to });
    setGuests(trip.guests || 1);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [today]);

  useEffect(() => {
    if (hydrated.current) saveTrip({ ...range, guests });
  }, [range, guests]);

  // Dismiss panels on outside press and Escape.
  useEffect(() => {
    if (!panel) return;
    const onDown = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) setPanel(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [panel]);

  const nights = range.from && range.to ? nightsBetween(range.from, range.to) : 0;

  const results = useMemo(
    () =>
      properties.filter((p) => {
        if (comingSoon) return false;
        if (category === "casas" && p.type !== "casa") return false;
        if (category === "apartamentos" && p.type !== "apartamento") return false;
        if (city !== ALL && p.citySlug !== city) return false;
        if (zone !== ALL && p.zoneSlug !== zone) return false;
        if (p.guests < guests) return false;
        if (today && range.from && range.to) {
          return rangeIsFree(range.from, range.to, blockedSet(today, p.blocked));
        }
        return true;
      }),
    [city, zone, guests, range, today, category, comingSoon],
  );

  // Pagination resets whenever the filters change: the page is keyed to the filter signature.
  const signature = JSON.stringify([city, zone, guests, range, category]);
  const [pageState, setPageState] = useState({ signature, page: 1 });
  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = pageState.signature === signature ? Math.min(pageState.page, pageCount) : 1;
  const pageItems = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const gridRef = useRef<HTMLDivElement>(null);
  const goToPage = (n: number) => {
    setPageState({ signature, page: n });
    const top = gridRef.current?.getBoundingClientRect().top ?? 0;
    const header = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    window.scrollTo({ top: window.scrollY + top - header - 24, behavior: "smooth" });
  };

  // With a single department, picking a zone implies it.
  const activeCity =
    cities.find((c) => c.slug === city) ?? (SINGLE_CITY && zone !== ALL ? cities[0] : undefined);
  const activeZone = activeCity?.zones.find((z) => z.slug === zone);
  const title = activeZone?.name ?? activeCity?.name ?? "Costa de Rocha";
  const subtitle =
    activeZone?.description ??
    (activeCity
      ? `${activeCity.zones.map((z) => z.name).join(", ")}. ${activeCity.name}, ${activeCity.country}.`
      : "Siete balnearios entre La Paloma y Punta del Diablo, sobre la costa atlántica de Uruguay.");
  const zoneLabel =
    zone !== ALL
      ? activeCity?.zones.find((z) => z.slug === zone)?.name
      : SINGLE_CITY
        ? "Todas las zonas"
        : (activeCity?.name ?? "Todas las zonas");
  const datesLabel =
    range.from && range.to
      ? `${formatShort(range.from)} – ${formatShort(range.to)}`
      : range.from
        ? `${formatShort(range.from)} – Salida`
        : "Añadir fechas";

  const reset = () => {
    setCity(ALL);
    setZone(ALL);
    setRange({ from: null, to: null });
    setGuests(1);
    setCategory("todos");
  };

  const toggle = (p: Panel) => setPanel((cur) => (cur === p ? null : p));

  return (
    <>
      <header className="nav-material sticky top-0 z-40">
        <div className="mx-auto max-w-[1280px] px-3 sm:px-6 md:px-12">
          <div className="flex h-16 items-center justify-between gap-6 md:grid md:grid-cols-[1fr_auto_1fr]">
            <Wordmark />
            <CategoryNav
              groupId="nav-desktop"
              active={category}
              onChange={setCategory}
              className="hidden md:flex"
            />
            <div className="flex justify-end">
              <SignInLink />
            </div>
          </div>
          <CategoryNav
            groupId="nav-mobile"
            active={category}
            onChange={setCategory}
            className="-mx-3 sm:-mx-6 px-3 sm:px-6 pb-3 md:hidden"
          />

          <div className="flex justify-center pb-4 pt-2 md:pb-5">
            <div ref={barRef} className="relative w-full md:max-w-[760px]" data-testid="filter-bar">
              <LayoutGroup id="filter-segments">
                <div
                  role="toolbar"
                  aria-label="Filtros"
                  className="flex w-full items-stretch rounded-full bg-white/25 p-1.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.35),0_8px_24px_-12px_rgba(0,0,0,0.35)] backdrop-blur-2xl backdrop-saturate-150"
                >
                  <Segment
                    active={panel === "zone"}
                    onClick={() => toggle("zone")}
                    icon={<MapPin className="size-4" strokeWidth={1.5} />}
                    label="Destino"
                    value={zoneLabel ?? ""}
                    testId="segment-zone"
                  />
                  <Divider hidden={panel === "zone" || panel === "dates"} />
                  <Segment
                    active={panel === "dates"}
                    onClick={() => toggle("dates")}
                    icon={<CalendarDays className="size-4" strokeWidth={1.5} />}
                    label="Fechas"
                    value={datesLabel}
                    testId="segment-dates"
                  />
                  <Divider hidden={panel === "dates" || panel === "guests"} />
                  <Segment
                    active={panel === "guests"}
                    onClick={() => toggle("guests")}
                    icon={<Users className="size-4" strokeWidth={1.5} />}
                    label="Huéspedes"
                    value={plural(guests, "huésped", "huéspedes")}
                    testId="segment-guests"
                    compact
                  />
                </div>
              </LayoutGroup>

              <AnimatePresence>
                {panel && (
                  <div className="pointer-events-none absolute inset-x-0 top-[calc(100%+8px)] z-50 flex justify-center">
                    <motion.div
                      key="panel"
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.22, ease: easeOut }}
                      style={{ transformOrigin: "top center" }}
                      className="pointer-events-auto w-full rounded-[20px] bg-white p-5 shadow-[0_0_0_0.5px_rgba(0,0,0,0.08),0_12px_40px_-12px_rgba(0,0,0,0.18)] md:w-[440px]"
                      data-testid={`panel-${panel}`}
                    >
                      {panel === "zone" && (
                        <ZonePanel
                          city={city}
                          zone={zone}
                          onCity={(c) => {
                            setCity(c);
                            setZone(ALL);
                          }}
                          onZone={setZone}
                        />
                      )}
                      {panel === "dates" && today && (
                        <div>
                          <RangeCalendar
                            id="catalog-calendar"
                            today={today}
                            value={range}
                            onChange={(r) => {
                              setRange(r);
                              if (r.from && r.to) setTimeout(() => setPanel(null), 260);
                            }}
                          />
                          <PanelFooter
                            note={
                              nights > 0
                                ? plural(nights, "noche", "noches")
                                : range.from
                                  ? "Elige la salida"
                                  : "Elige la llegada"
                            }
                            onClear={range.from ? () => setRange({ from: null, to: null }) : undefined}
                          />
                        </div>
                      )}
                      {panel === "guests" && (
                        <GuestStepper
                          value={guests}
                          onChange={setGuests}
                          max={8}
                          hint="Máximo 8 por alojamiento"
                        />
                      )}
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1280px] flex-1 px-3 sm:px-6 pb-24 pt-4 sm:pt-8 md:px-12 md:pt-10">
        <OffersHero />

        <div className="flex flex-col gap-2 pb-5 sm:pb-10 pt-8 sm:pt-16 md:flex-row md:items-end md:justify-between md:gap-12">
          <div className="min-w-0">
            {activeCity && (
              <p className="pb-1 text-[15px] text-ink-2" data-testid="location-eyebrow">
                {activeZone ? `${activeCity.name}, ${activeCity.country}` : activeCity.country}
              </p>
            )}
            <motion.h1
              key={title}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: easeOut }}
              className="display text-[34px] font-semibold md:text-[48px]"
              data-testid="catalog-title"
            >
              {title}
            </motion.h1>
            <p className="max-w-[60ch] pt-2 text-[17px] text-ink-2">{subtitle}</p>
          </div>
          <p className="tnum text-[15px] text-ink-2" data-testid="results-count" aria-live="polite">
            {plural(results.length, "alojamiento", "alojamientos")}
          </p>
        </div>

        <div ref={gridRef} />
        <motion.ul
          layout
          className="grid grid-cols-1 gap-x-4 sm:gap-x-8 gap-y-6 sm:gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {pageItems.map((p, i) => (
              <motion.li
                key={p.slug}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={spring}
              >
                <PropertyCard property={p} nights={nights} eager={i < 3} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {pageCount > 1 && (
          <Pagination page={page} pageCount={pageCount} total={results.length} onChange={goToPage} />
        )}

        <AnimatePresence>
          {comingSoon && (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.32, ease: easeOut }}
              className="flex flex-col items-center rounded-[20px] bg-grouped px-3 sm:px-6 py-20 text-center"
              data-testid="coming-soon"
            >
              {category === "experiencias" ? (
                <Compass className="size-7 text-ink" strokeWidth={1.5} aria-hidden />
              ) : (
                <ConciergeBell className="size-7 text-ink" strokeWidth={1.5} aria-hidden />
              )}
              <p className="pt-4 text-[17px] font-semibold">
                {categories.find((c) => c.id === category)?.label} llegan pronto.
              </p>
              <p className="max-w-[40ch] pt-1 text-[15px] text-ink-2">
                {category === "experiencias"
                  ? "Rutas de arquitectura, mesas de mercado y paseos con quien mejor conoce cada barrio."
                  : "Traslados, limpieza extra y un chef en casa, reservados junto a tu estancia."}
              </p>
              <motion.button
                whileTap={tap}
                onClick={() => setCategory("todos")}
                className="mt-6 rounded-full bg-ink px-5 py-2.5 text-[15px] font-medium text-white"
              >
                Ver alojamientos
              </motion.button>
            </motion.div>
          )}
          {results.length === 0 && !comingSoon && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-[20px] bg-grouped px-3 sm:px-6 py-8 sm:py-16 text-center"
              data-testid="empty-state"
            >
              <p className="text-[17px] font-semibold">Nada disponible con estos filtros.</p>
              <p className="pt-1 text-[15px] text-ink-2">Prueba otras fechas o una zona distinta.</p>
              <motion.button
                whileTap={tap}
                onClick={reset}
                className="mt-6 rounded-full bg-ink px-5 py-2.5 text-[15px] font-medium text-white"
              >
                Restablecer filtros
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        <SummerDestinations
          onPick={(c, z) => {
            setCategory("todos");
            setCity(c);
            setZone(z);
            setPanel(null);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </main>
    </>
  );
}

function Segment({
  active,
  onClick,
  icon,
  label,
  value,
  testId,
  compact,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  value: string;
  testId: string;
  compact?: boolean;
}) {
  return (
    <motion.button
      type="button"
      whileTap={tap}
      onClick={onClick}
      aria-expanded={active}
      data-testid={testId}
      className={`relative flex min-w-0 items-center gap-2 rounded-full px-3 py-2 text-left md:px-5 md:py-2.5 ${compact ? "shrink-0 md:flex-1" : "flex-1"}`}
    >
      {active && (
        <motion.span
          layoutId="segment-pill"
          transition={spring}
          className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_-2px_rgba(0,0,0,0.3)]"
        />
      )}
      <span
        className={`relative hidden transition-colors duration-200 sm:block ${active ? "text-ink-2" : "text-white/85"}`}
      >
        {icon}
      </span>
      <span
        className={`relative min-w-0 transition-colors duration-200 ${active ? "text-ink" : "text-white"}`}
      >
        <span
          className={`block text-[11px] font-medium leading-tight transition-colors duration-200 ${active ? "text-ink-3" : "text-white/80"}`}
        >
          {label}
        </span>
        <span className="tnum block truncate text-[13px] font-medium leading-tight md:text-[15px]">
          {value}
        </span>
      </span>
    </motion.button>
  );
}

function Divider({ hidden }: { hidden: boolean }) {
  return (
    <span
      aria-hidden
      className={`my-2 w-px shrink-0 bg-white/30 transition-opacity duration-200 ${hidden ? "opacity-0" : ""}`}
    />
  );
}

function ZonePanel({
  city,
  zone,
  onCity,
  onZone,
}: {
  city: string;
  zone: string;
  onCity: (c: string) => void;
  onZone: (z: string) => void;
}) {
  const active = SINGLE_CITY ? cities[0] : cities.find((c) => c.slug === city);
  const cityOptions = [{ slug: ALL, name: "Todas" }, ...cities];

  return (
    <div className="flex flex-col gap-5">
      <div className={SINGLE_CITY ? "hidden" : ""}>
        <p className="pb-2 text-[13px] font-medium text-ink-2">Ciudad</p>
        <LayoutGroup id="city">
          <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-grouped p-1">
            {cityOptions.map((c) => (
              <Pill key={c.slug} active={city === c.slug} onClick={() => onCity(c.slug)} layoutId="city-pill">
                {c.name}
              </Pill>
            ))}
          </div>
        </LayoutGroup>
      </div>
      <AnimatePresence initial={false} mode="popLayout">
        {active && (
          <motion.div
            key={active.slug}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: easeOut }}
          >
            <p className="pb-2 text-[13px] font-medium text-ink-2">
              Balnearios de {active.name}, de oeste a este
            </p>
            <LayoutGroup id="zone">
              <div className="flex flex-wrap gap-1">
                {[{ slug: ALL, name: "Todas las zonas" }, ...active.zones].map((z) => (
                  <Pill
                    key={z.slug}
                    active={zone === z.slug}
                    onClick={() => onZone(z.slug)}
                    layoutId="zone-pill"
                    outlined
                  >
                    {z.name}
                  </Pill>
                ))}
              </div>
            </LayoutGroup>
            <AnimatePresence mode="popLayout" initial={false}>
              {active.zones.find((z) => z.slug === zone) && (
                <motion.p
                  key={zone}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: easeOut }}
                  className="pt-3 text-[13px] leading-relaxed text-ink-2"
                  data-testid="zone-description"
                >
                  {active.zones.find((z) => z.slug === zone)?.description}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Pagination({
  page,
  pageCount,
  total,
  onChange,
}: {
  page: number;
  pageCount: number;
  total: number;
  onChange: (n: number) => void;
}) {
  const first = (page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page * PAGE_SIZE, total);
  return (
    <nav
      aria-label="Paginación"
      className="flex flex-col items-center gap-4 pt-8 sm:pt-16"
      data-testid="pagination"
    >
      <div className="flex items-center gap-2">
        <motion.button
          type="button"
          whileTap={tap}
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
          aria-label="Página anterior"
          className="grid size-10 place-items-center rounded-full bg-grouped text-ink transition-colors hover:bg-[#e8e8ed] disabled:pointer-events-none disabled:text-ink-3/50"
        >
          <ChevronLeft className="size-[18px]" strokeWidth={1.5} />
        </motion.button>
        <LayoutGroup id="pages">
          <div className="flex items-center gap-1 rounded-full bg-grouped p-1">
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
              <motion.button
                key={n}
                type="button"
                whileTap={tap}
                onClick={() => onChange(n)}
                aria-current={n === page ? "page" : undefined}
                aria-label={`Página ${n}`}
                className={`tnum relative grid size-8 place-items-center rounded-full text-[13px] font-medium transition-colors ${
                  n === page ? "text-white" : "text-ink-2 hover:text-ink"
                }`}
              >
                {n === page && (
                  <motion.span
                    layoutId="page-pill"
                    transition={spring}
                    className="absolute inset-0 rounded-full bg-ink"
                  />
                )}
                <span className="relative">{n}</span>
              </motion.button>
            ))}
          </div>
        </LayoutGroup>
        <motion.button
          type="button"
          whileTap={tap}
          disabled={page === pageCount}
          onClick={() => onChange(page + 1)}
          aria-label="Página siguiente"
          className="grid size-10 place-items-center rounded-full bg-grouped text-ink transition-colors hover:bg-[#e8e8ed] disabled:pointer-events-none disabled:text-ink-3/50"
        >
          <ChevronRight className="size-[18px]" strokeWidth={1.5} />
        </motion.button>
      </div>
      <p className="tnum text-[13px] text-ink-2" data-testid="pagination-range">
        Mostrando {first}–{last} de {total}
      </p>
    </nav>
  );
}

function Pill({
  active,
  onClick,
  children,
  layoutId,
  outlined,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  layoutId: string;
  outlined?: boolean;
}) {
  return (
    <motion.button
      type="button"
      whileTap={tap}
      onClick={onClick}
      aria-pressed={active}
      className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
        active ? (outlined ? "text-white" : "text-ink") : "text-ink-2 hover:text-ink"
      } ${outlined && !active ? "shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]" : ""}`}
    >
      {active && (
        <motion.span
          layoutId={layoutId}
          transition={spring}
          className={`absolute inset-0 rounded-full ${
            outlined
              ? "bg-ink"
              : "bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.06),0_2px_6px_-2px_rgba(0,0,0,0.12)]"
          }`}
        />
      )}
      <span className="relative">{children}</span>
    </motion.button>
  );
}

function PanelFooter({ note, onClear }: { note: string; onClear?: () => void }) {
  return (
    <div className="hairline-t mt-3 flex items-center justify-between pt-3">
      <p className="tnum text-[13px] text-ink-2">{note}</p>
      {onClear && (
        <button type="button" onClick={onClear} className="text-[13px] font-medium text-accent">
          Borrar fechas
        </button>
      )}
    </div>
  );
}
