"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { Check, X } from "lucide-react";
import {
  type ISODate,
  blockedSet,
  money,
  formatLong,
  formatShort,
  nightsBetween,
  rangeIsFree,
  useToday,
} from "@/lib/date";
import { plural } from "@/lib/properties";
import { easeOut, spring, tap } from "@/lib/motion";
import { loadTrip, saveTrip } from "@/lib/trip";
import { RangeCalendar, type Range } from "./range-calendar";
import { GuestStepper } from "./guest-stepper";
import { AnimatedNumber } from "./animated-number";

export type BookingProperty = {
  slug: string;
  title: string;
  location: string;
  photo: { src: string; alt: string };
  price: number;
  cleaning: number;
  currency: "USD";
  offer?: { percent: number; minNights: number; title: string };
  maxGuests: number;
  blocked: number[];
  checkIn: string;
  checkOut: string;
};

type Step = "cart" | "checkout" | "done" | null;

export function Booking({ property: p }: { property: BookingProperty }) {
  const today = useToday();
  const [range, setRange] = useState<Range>({ from: null, to: null });
  const [guests, setGuests] = useState(1);
  const [step, setStep] = useState<Step>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const restored = useRef(false);

  const blocked = useMemo(
    () => (today ? blockedSet(today, p.blocked) : new Set<ISODate>()),
    [today, p.blocked],
  );

  // Carry the trip planned in the catalog into this page, when it fits.
  useEffect(() => {
    if (!today || restored.current) return;
    restored.current = true;
    const trip = loadTrip();
    if (!trip) return;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time restore from sessionStorage */
    if (trip.from && trip.to && trip.from >= today && rangeIsFree(trip.from, trip.to, blocked)) {
      setRange({ from: trip.from, to: trip.to });
    }
    setGuests(Math.min(Math.max(trip.guests || 1, 1), p.maxGuests));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [today, blocked, p.maxGuests]);

  useEffect(() => {
    if (restored.current) saveTrip({ ...range, guests });
  }, [range, guests]);

  const nights = range.from && range.to ? nightsBetween(range.from, range.to) : 0;
  const subtotal = nights * p.price;
  const discount =
    p.offer && nights >= p.offer.minNights ? Math.round((subtotal * p.offer.percent) / 100) : 0;
  const total = nights ? subtotal - discount + p.cleaning : 0;
  const ready = nights > 0;

  const cart = {
    today,
    range,
    setRange,
    guests,
    setGuests,
    blocked,
    nights,
    subtotal,
    discount,
    total,
  };

  const reset = () => {
    setStep(null);
    setConfirmation(null);
    setRange({ from: null, to: null });
  };

  return (
    <>
      {/* Desktop: sticky cart */}
      <aside className="hidden lg:block" aria-label="Reserva">
        <div
          className="sticky top-24 rounded-[20px] bg-white p-6 shadow-[0_0_0_0.5px_rgba(0,0,0,0.08),0_8px_32px_-12px_rgba(0,0,0,0.12)]"
          data-testid="booking-panel"
        >
          <CartContent p={p} cart={cart} calendarId="cal-desktop" />
          <PrimaryButton disabled={!ready} onClick={() => setStep("checkout")} testId="reserve-cta">
            Reservar fechas
          </PrimaryButton>
          <p className="pt-3 text-center text-[13px] text-ink-3">
            {ready ? "Aún no se te cobrará nada" : "Selecciona llegada y salida"}
          </p>
        </div>
      </aside>

      {/* Mobile: persistent frosted bar */}
      <div
        className="material hairline-t fixed inset-x-0 bottom-0 z-40 lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        data-testid="mobile-bar"
      >
        <div className="flex items-center justify-between gap-4 px-3 sm:px-6 py-3">
          <div className="min-w-0">
            {ready && range.from && range.to ? (
              <>
                <p className="tnum text-[17px] font-semibold">
                  <AnimatedNumber value={total} format={money(p.currency)} />{" "}
                  <span className="text-[13px] font-normal text-ink-2">total</span>
                </p>
                <p className="tnum truncate text-[13px] text-ink-2">
                  {formatShort(range.from)} – {formatShort(range.to)} · {plural(nights, "noche", "noches")}
                </p>
              </>
            ) : (
              <>
                <p className="tnum text-[17px] font-semibold">
                  {money(p.currency)(p.price)}{" "}
                  <span className="text-[13px] font-normal text-ink-2">/noche</span>
                </p>
                {p.offer ? (
                  <p className="tnum text-[13px] font-medium text-accent" data-testid="offer-hint">
                    −{p.offer.percent}% desde {p.offer.minNights} noches
                  </p>
                ) : (
                  <p className="text-[13px] text-ink-2">Añade fechas para ver el total</p>
                )}
              </>
            )}
          </div>
          <motion.button
            type="button"
            whileTap={tap}
            onClick={() => setStep(ready ? "checkout" : "cart")}
            className="shrink-0 rounded-full bg-ink px-5 py-3 text-[15px] font-medium text-white"
            data-testid="mobile-reserve"
          >
            {ready ? "Reservar" : "Elegir fechas"}
          </motion.button>
        </div>
      </div>

      <Sheet open={step !== null} onClose={() => (step === "done" ? reset() : setStep(null))}>
        <AnimatePresence mode="wait" initial={false}>
          {step === "cart" && (
            <StepFrame key="cart">
              <SheetHeader title="Tus fechas" onClose={() => setStep(null)} />
              <CartContent p={p} cart={cart} calendarId="cal-sheet" />
              <PrimaryButton disabled={!ready} onClick={() => setStep("checkout")} testId="sheet-reserve-cta">
                Reservar fechas
              </PrimaryButton>
            </StepFrame>
          )}
          {step === "checkout" && range.from && range.to && (
            <StepFrame key="checkout">
              <SheetHeader title="Confirma tu reserva" onClose={() => setStep(null)} />
              <OrderRecap
                p={p}
                from={range.from}
                to={range.to}
                guests={guests}
                nights={nights}
                total={total}
              />
              <CheckoutForm
                total={total}
                currency={p.currency}
                onSubmit={(c) => {
                  setConfirmation(c);
                  setStep("done");
                }}
              />
            </StepFrame>
          )}
          {step === "done" && confirmation && range.from && range.to && (
            <StepFrame key="done">
              <Confirmed
                c={confirmation}
                p={p}
                from={range.from}
                to={range.to}
                guests={guests}
                total={total}
                onDone={reset}
              />
            </StepFrame>
          )}
        </AnimatePresence>
      </Sheet>
    </>
  );
}

type Cart = {
  today: ISODate | null;
  range: Range;
  setRange: (r: Range) => void;
  guests: number;
  setGuests: (n: number) => void;
  blocked: Set<ISODate>;
  nights: number;
  subtotal: number;
  discount: number;
  total: number;
};

function CartContent({ p, cart, calendarId }: { p: BookingProperty; cart: Cart; calendarId: string }) {
  const { today, range, setRange, guests, setGuests, blocked, nights, subtotal, discount, total } = cart;

  return (
    <div className="flex flex-col">
      <div className="flex items-baseline justify-between pb-5">
        <p className="tnum text-[22px] font-semibold">
          {money(p.currency)(p.price)} <span className="text-[15px] font-normal text-ink-2">/noche</span>
        </p>
        <button
          type="button"
          onClick={() => setRange({ from: null, to: null })}
          className={`text-[13px] font-medium text-accent transition-opacity ${range.from ? "" : "pointer-events-none opacity-0"}`}
          tabIndex={range.from ? 0 : -1}
        >
          Borrar fechas
        </button>
      </div>

      {p.offer && (
        <p className="-mt-3 pb-4 text-[13px] text-ink-2" data-testid="offer-hint">
          <span className="font-medium text-accent">Oferta especial:</span>{" "}
          <span className="tnum">
            −{p.offer.percent}% desde {p.offer.minNights} noches
          </span>
        </p>
      )}

      <div className="grid grid-cols-2 overflow-hidden rounded-[14px] bg-grouped text-left">
        <DateField label="Llegada" value={range.from} />
        <DateField label="Salida" value={range.to} divider />
      </div>

      <div className="pt-4">
        {today ? (
          <RangeCalendar id={calendarId} today={today} value={range} onChange={setRange} blocked={blocked} />
        ) : (
          <div className="h-[330px]" aria-hidden />
        )}
      </div>

      <div className="hairline-t mt-4 pt-4">
        <GuestStepper value={guests} onChange={setGuests} max={p.maxGuests} hint={`Hasta ${p.maxGuests}`} />
      </div>

      <AnimatePresence initial={false}>
        {nights > 0 && (
          <motion.div
            key="summary"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.36, ease: easeOut }}
            className="overflow-hidden"
          >
            <dl className="hairline-t mt-4 flex flex-col gap-2 pt-4 text-[15px]" data-testid="price-summary">
              <Row label={`${money(p.currency)(p.price)} × ${plural(nights, "noche", "noches")}`}>
                <AnimatedNumber value={subtotal} format={money(p.currency)} testId="subtotal" />
              </Row>
              <AnimatePresence initial={false}>
                {discount > 0 && p.offer && (
                  <motion.div
                    key="discount"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.28, ease: easeOut }}
                    className="overflow-hidden"
                  >
                    <Row label={`Oferta · −${p.offer.percent}%`}>
                      <span className="tnum text-accent" data-testid="discount">
                        −{money(p.currency)(discount)}
                      </span>
                    </Row>
                  </motion.div>
                )}
              </AnimatePresence>
              <Row label="Limpieza">
                <span className="tnum" data-testid="cleaning">
                  {money(p.currency)(p.cleaning)}
                </span>
              </Row>
              <div className="hairline-t mt-2 flex items-baseline justify-between pt-3">
                <dt className="font-semibold">Total</dt>
                <dd className="text-[17px] font-semibold">
                  <AnimatedNumber value={total} format={money(p.currency)} testId="total" />
                </dd>
              </div>
            </dl>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="h-5" />
    </div>
  );
}

function DateField({ label, value, divider }: { label: string; value: ISODate | null; divider?: boolean }) {
  return (
    <div className={`px-4 py-3 ${divider ? "shadow-[inset_0.5px_0_0_rgba(0,0,0,0.12)]" : ""}`}>
      <p className="text-[11px] font-medium text-ink-3">{label}</p>
      <p
        className={`tnum text-[15px] font-medium ${value ? "text-ink" : "text-ink-3"}`}
        data-testid={`field-${label.toLowerCase()}`}
      >
        {value ? formatShort(value) : "Añadir"}
      </p>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between">
      <dt className="tnum text-ink-2">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function PrimaryButton({
  children,
  disabled,
  onClick,
  testId,
  type = "button",
}: {
  children: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  testId?: string;
  type?: "button" | "submit";
}) {
  return (
    <motion.button
      type={type}
      whileTap={disabled ? undefined : tap}
      disabled={disabled}
      onClick={onClick}
      data-testid={testId}
      className="w-full rounded-full bg-ink py-3.5 text-[17px] font-medium text-white transition-colors duration-200 hover:bg-black disabled:bg-[#e8e8ed] disabled:text-ink-3"
    >
      {children}
    </motion.button>
  );
}

/* ---------- Sheet ---------- */

const mq = "(min-width: 768px)";
function useIsDesktop() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(mq);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(mq).matches,
    () => true,
  );
}

function Sheet({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const desktop = useIsDesktop();
  const drag = useDragControls();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center md:items-center md:p-6">
          <motion.div
            key="scrim"
            className="absolute inset-0 bg-black/30"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: easeOut }}
            onClick={onClose}
          />
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            data-testid="sheet"
            initial={desktop ? { opacity: 0, y: 16, scale: 0.98 } : { y: "100%" }}
            animate={desktop ? { opacity: 1, y: 0, scale: 1 } : { y: 0 }}
            exit={desktop ? { opacity: 0, y: 16, scale: 0.98 } : { y: "100%" }}
            transition={spring}
            drag={desktop ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            dragListener={false}
            dragControls={drag}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 500) onClose();
            }}
            className="relative max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-[20px] bg-white px-3 sm:px-6 pb-[calc(24px+env(safe-area-inset-bottom))] pt-2 md:max-w-[460px] md:rounded-[20px] md:p-8"
          >
            <div
              className="-mx-3 sm:-mx-6 -mt-2 flex touch-none justify-center pb-3 pt-2 md:hidden"
              onPointerDown={(e) => drag.start(e)}
              aria-hidden
            >
              <span className="h-1 w-9 rounded-full bg-black/15" />
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function StepFrame({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}

function SheetHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between pb-5">
      <h2 className="display text-[22px] font-semibold">{title}</h2>
      <motion.button
        type="button"
        whileTap={tap}
        onClick={onClose}
        aria-label="Cerrar"
        className="grid size-9 place-items-center rounded-full bg-grouped"
      >
        <X className="size-4" strokeWidth={1.5} />
      </motion.button>
    </div>
  );
}

function OrderRecap({
  p,
  from,
  to,
  guests,
  nights,
  total,
}: {
  p: BookingProperty;
  from: ISODate;
  to: ISODate;
  guests: number;
  nights: number;
  total: number;
}) {
  return (
    <div className="flex gap-4 rounded-[14px] bg-grouped p-3" data-testid="order-recap">
      <div className="relative size-[72px] shrink-0 overflow-hidden rounded-[10px]">
        <Image src={p.photo.src} alt={p.photo.alt} fill sizes="72px" className="object-cover" />
      </div>
      <div className="min-w-0 text-[13px]">
        <p className="truncate text-[15px] font-semibold">{p.title}</p>
        <p className="tnum text-ink-2">
          {formatShort(from)} – {formatShort(to)} · {plural(nights, "noche", "noches")}
        </p>
        <p className="tnum text-ink-2">
          {plural(guests, "huésped", "huéspedes")} ·{" "}
          <span className="font-medium text-ink">{money(p.currency)(total)}</span>
        </p>
      </div>
    </div>
  );
}

/* ---------- Checkout ---------- */

type Confirmation = { name: string; phone: string; email: string; note: string; ref: string };

const validators = {
  name: (v: string) => (v.trim().length >= 2 ? "" : "Escribe tu nombre completo."),
  phone: (v: string) => (v.replace(/[^\d]/g, "").length >= 9 ? "" : "Introduce un teléfono válido."),
  email: (v: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Introduce un correo válido."),
};

function CheckoutForm({
  total,
  currency,
  onSubmit,
}: {
  total: number;
  currency: "USD";
  onSubmit: (c: Confirmation) => void;
}) {
  const p = { currency };
  const [values, setValues] = useState({ name: "", phone: "", email: "", note: "" });
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const errors = {
    name: validators.name(values.name),
    phone: validators.phone(values.phone),
    email: validators.email(values.email),
  };
  const valid = !errors.name && !errors.phone && !errors.email;

  const field = (key: keyof typeof values) => ({
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setValues((v) => ({ ...v, [key]: e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [key]: true })),
  });

  return (
    <form
      noValidate
      className="flex flex-col gap-3 pt-5"
      data-testid="checkout-form"
      onSubmit={(e) => {
        e.preventDefault();
        setTouched({ name: true, phone: true, email: true });
        if (!valid) return;
        const ref = `RT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
        onSubmit({ ...values, ref });
      }}
    >
      <Field label="Nombre y apellidos" error={touched.name ? errors.name : ""}>
        <input
          {...field("name")}
          name="name"
          autoComplete="name"
          className={inputCls}
          placeholder="Lucía Fernández"
        />
      </Field>
      <Field label="WhatsApp o teléfono" error={touched.phone ? errors.phone : ""}>
        <input
          {...field("phone")}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          className={`${inputCls} tnum`}
          placeholder="099 123 456"
        />
      </Field>
      <Field label="Correo electrónico" error={touched.email ? errors.email : ""}>
        <input
          {...field("email")}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          className={inputCls}
          placeholder="lucia@correo.com.uy"
        />
      </Field>
      <Field label="Nota de llegada (opcional)">
        <textarea
          {...field("note")}
          name="note"
          rows={3}
          className={`${inputCls} resize-none`}
          placeholder="Hora aproximada de llegada, peticiones especiales…"
        />
      </Field>
      <div className="pt-2">
        <PrimaryButton type="submit" testId="submit-reservation">
          Confirmar · <span className="tnum">{money(p.currency)(total)}</span>
        </PrimaryButton>
      </div>
      <p className="text-center text-[13px] text-ink-3">El anfitrión confirmará la reserva por WhatsApp.</p>
    </form>
  );
}

const inputCls =
  "w-full rounded-[14px] bg-grouped px-4 py-3 text-[17px] text-ink outline-none transition-shadow duration-200 placeholder:text-ink-3 focus:bg-white focus:shadow-[0_0_0_1px_#0071e3,0_0_0_4px_rgba(0,113,227,0.15)] md:text-[15px]";

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block pb-1.5 text-[13px] font-medium text-ink-2">{label}</span>
      {children}
      <AnimatePresence initial={false}>
        {error && (
          <motion.span
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: easeOut }}
            className="block overflow-hidden text-[13px] text-[#d70015]"
            role="alert"
          >
            <span className="block pt-1.5">{error}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}

function Confirmed({
  c,
  p,
  from,
  to,
  guests,
  total,
  onDone,
}: {
  c: Confirmation;
  p: BookingProperty;
  from: ISODate;
  to: ISODate;
  guests: number;
  total: number;
  onDone: () => void;
}) {
  const first = c.name.trim().split(/\s+/)[0];
  return (
    <div className="flex flex-col items-center pt-4 text-center" data-testid="confirmation">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ ...spring, delay: 0.05 }}
        className="grid size-14 place-items-center rounded-full bg-ink text-white"
      >
        <Check className="size-6" strokeWidth={2} />
      </motion.div>
      <h2 className="display pt-5 text-[28px] font-semibold">Reserva solicitada</h2>
      <p className="max-w-[34ch] pt-2 text-[15px] text-ink-2">
        Gracias, {first}. Te escribiremos al <span className="tnum text-ink">{c.phone}</span> para confirmar
        la llegada.
      </p>

      <dl className="mt-6 w-full rounded-[14px] bg-grouped p-4 text-left text-[15px]">
        <RecapRow label="Alojamiento" value={p.title} />
        <RecapRow label="Llegada" value={`${capitalize(formatLong(from))}, desde las ${p.checkIn}`} />
        <RecapRow label="Salida" value={`${capitalize(formatLong(to))}, antes de las ${p.checkOut}`} />
        <RecapRow label="Huéspedes" value={plural(guests, "huésped", "huéspedes")} />
        <RecapRow label="Total" value={money(p.currency)(total)} strong />
        <RecapRow label="Referencia" value={c.ref} testId="reservation-ref" />
      </dl>

      <div className="w-full pt-6">
        <PrimaryButton onClick={onDone} testId="done">
          Listo
        </PrimaryButton>
      </div>
    </div>
  );
}

function RecapRow({
  label,
  value,
  strong,
  testId,
}: {
  label: string;
  value: string;
  strong?: boolean;
  testId?: string;
}) {
  return (
    <div className="flex justify-between gap-4 py-1.5">
      <dt className="shrink-0 text-ink-2">{label}</dt>
      <dd className={`tnum text-right ${strong ? "font-semibold" : ""}`} data-testid={testId}>
        {value}
      </dd>
    </div>
  );
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
