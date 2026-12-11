/**
 * Where Rentado operates. A city is the unit a guest picks first (a city or, in Uruguay,
 * a department); zones are the neighbourhoods or balnearios inside it.
 *
 * To expand, append a department — e.g. `{ slug: "maldonado", name: "Maldonado", … }` for
 * Punta del Este, or `"canelones"` — with its zones in geographic order. Nothing else changes.
 */

export type Currency = "USD";

export type Zone = {
  slug: string;
  name: string;
  /** Short editorial line for the location filter and the property page. */
  description: string;
  /** Cover photo for zones without listings yet; otherwise a listing's photo is used. */
  image?: string;
};

export type City = {
  slug: string;
  name: string;
  country: "Uruguay";
  currency: Currency;
  zones: Zone[];
};

export const cities: City[] = [
  {
    slug: "rocha",
    name: "Rocha",
    country: "Uruguay",
    currency: "USD",
    // West to east along the coast.
    zones: [
      {
        slug: "la-paloma",
        name: "La Paloma",
        description:
          "Balneario principal con servicios todo el año, puerto, faro del Cabo Santa María y playas de bahía y surf (La Balconada, Los Botes, Bahía Grande).",
      },
      {
        slug: "la-pedrera",
        name: "La Pedrera",
        description:
          "Pueblo sobre barrancas frente al océano, perfil bohemio, gastronomía y playas El Barco y Desplayado.",
      },
      {
        slug: "el-palenque",
        name: "El Palenque",
        description:
          "Enclave agreste y silencioso entre dunas y bosques de pinos, ideal para desconexión total.",
        image: "/images/zona-el-palenque.jpg",
      },
      {
        slug: "cabo-polonio",
        name: "Cabo Polonio",
        description:
          "Parque nacional sin red eléctrica con acceso 4x4, reserva de lobos marinos, faro y ranchos sobre la arena.",
        image: "/images/zona-cabo-polonio.jpg",
      },
      {
        slug: "barra-de-valizas",
        name: "Barra de Valizas",
        description:
          "Encuentro del arroyo Valizas con el océano, ambiente artesanal y acceso a las dunas hacia el Cerro de la Buena Vista.",
      },
      {
        slug: "aguas-dulces",
        name: "Aguas Dulces",
        description:
          "Balneario familiar tradicional conocido por sus casas de madera frente al mar y gastronomía local con butiá.",
        image: "/images/zona-aguas-dulces.jpg",
      },
      {
        slug: "punta-del-diablo",
        name: "Punta del Diablo",
        description:
          "Antiguo pueblo de pescadores con amplia oferta de casas y cabañas alrededor de Playa de la Viuda, Playa del Rivero y Playa de los Pescadores, junto al Parque Nacional de Santa Teresa.",
      },
    ],
  },
];

/** Most popular summer destinations, in the order the catalog shows them. */
export const summerHighlights: { citySlug: string; zoneSlug: string }[] = [
  { citySlug: "rocha", zoneSlug: "punta-del-diablo" },
  { citySlug: "rocha", zoneSlug: "la-pedrera" },
  { citySlug: "rocha", zoneSlug: "cabo-polonio" },
  { citySlug: "rocha", zoneSlug: "la-paloma" },
  { citySlug: "rocha", zoneSlug: "barra-de-valizas" },
  { citySlug: "rocha", zoneSlug: "aguas-dulces" },
  { citySlug: "rocha", zoneSlug: "el-palenque" },
];

export function getCity(slug: string) {
  return cities.find((c) => c.slug === slug);
}

export function getZone(citySlug: string, zoneSlug: string) {
  return getCity(citySlug)?.zones.find((z) => z.slug === zoneSlug);
}
