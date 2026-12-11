/** Seasonal offers. Each one is a real discount the property's cart applies. */
export type Offer = {
  propertySlug: string;
  eyebrow: string;
  title: string;
  copy: string;
  /** Percentage off the nightly subtotal. */
  percent: number;
  /** Minimum nights for the discount to apply. */
  minNights: number;
};

export const offers: Offer[] = [
  {
    propertySlug: "casa-la-viuda",
    eyebrow: "Punta del Diablo · Verano",
    title: "Una semana frente al mar",
    copy: "Siete noches o más en la casa de madera de Playa de la Viuda.",
    percent: 15,
    minNights: 7,
  },
  {
    propertySlug: "casa-la-barranca",
    eyebrow: "La Pedrera · Atardeceres",
    title: "Cuatro noches sobre la barranca",
    copy: "El océano a los pies y la playa El Barco a un paso.",
    percent: 10,
    minNights: 4,
  },
  {
    propertySlug: "casa-la-balconada",
    eyebrow: "La Paloma · En familia",
    title: "Piscina, playa y espacio para todos",
    copy: "Cinco noches o más en la casa más amplia de La Paloma.",
    percent: 12,
    minNights: 5,
  },
  {
    propertySlug: "casa-blanca-aguas-dulces",
    eyebrow: "Aguas Dulces · Escapada",
    title: "Piscina frente al Atlántico",
    copy: "Tres noches o más en la casa blanca de Aguas Dulces.",
    percent: 10,
    minNights: 3,
  },
  {
    propertySlug: "apartamento-faro-la-paloma",
    eyebrow: "La Paloma · Estancia larga",
    title: "La Paloma sin prisa",
    copy: "Cinco noches o más junto al faro del Cabo Santa María.",
    percent: 12,
    minNights: 5,
  },
];

export function offerFor(slug: string) {
  return offers.find((o) => o.propertySlug === slug);
}
