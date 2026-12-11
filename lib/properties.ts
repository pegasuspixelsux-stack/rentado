export type AmenityKey =
  | "wifi"
  | "kitchen"
  | "ac"
  | "workspace"
  | "washer"
  | "parking"
  | "pool"
  | "terrace"
  | "garden"
  | "elevator"
  | "tv"
  | "coffee";

import { type Currency, cities, getCity, getZone } from "@/data/locations";

export { cities, getCity, getZone };

export type PropertyType = "casa" | "apartamento";

export type Property = {
  slug: string;
  type: PropertyType;
  title: string;
  citySlug: string;
  zoneSlug: string;
  guests: number;
  bedrooms: number;
  beds: number;
  baths: number;
  size: number; // m²
  price: number; // per night, in the city's currency
  cleaning: number; // per stay
  summary: string;
  description: string[];
  amenities: AmenityKey[];
  photos: { src: string; alt: string }[];
  /** Blocked nights, as day offsets from today. Kept relative so the demo always has availability. */
  blocked: number[];
  checkIn: string;
  checkOut: string;
};

const photos = (slug: string, alts: string[]) =>
  alts.map((alt, i) => ({ src: `/images/${slug}-${i + 1}.jpg`, alt }));

export const properties: Property[] = [
  {
    slug: "apartamento-faro-la-paloma",
    type: "apartamento",
    title: "Apartamento con vista al faro",
    citySlug: "rocha",
    zoneSlug: "la-paloma",
    guests: 4,
    bedrooms: 2,
    beds: 2,
    baths: 2,
    size: 85,
    price: 130,
    cleaning: 40,
    summary:
      "Un apartamento sereno a dos cuadras del faro del Cabo Santa María, con luz de tarde todo el año.",
    description: [
      "Ventanales al oeste, madera clara y un living que recibe el atardecer en diagonal.",
      "Cocina completa y dormitorio principal con baño propio. Supermercado, farmacia y la playa Los Botes a pocos minutos caminando.",
    ],
    amenities: ["wifi", "kitchen", "ac", "workspace", "washer", "elevator", "coffee", "tv"],
    photos: photos("apartamento-faro-la-paloma", [
      "Living con sofá de lino y ventanales",
      "Zona de estar abierta al comedor",
      "Cocina blanca con isla",
      "Dormitorio principal",
      "Rincón de lectura junto a la ventana",
    ]),
    blocked: [3, 4, 5, 12, 13, 21, 22, 23, 24, 38, 39, 40],
    checkIn: "15:00",
    checkOut: "11:00",
  },
  {
    slug: "casa-del-bosque",
    type: "casa",
    title: "Casa del bosque",
    citySlug: "rocha",
    zoneSlug: "el-palenque",
    guests: 6,
    bedrooms: 3,
    beds: 4,
    baths: 2,
    size: 180,
    price: 240,
    cleaning: 70,
    summary: "Madera y vidrio entre pinos y dunas, en el enclave más silencioso de la costa.",
    description: [
      "Volúmenes de madera abiertos a un jardín de pinos. La planta baja es un único espacio continuo entre living, comedor y cocina.",
      "Arriba, tres dormitorios con vista al bosque. Sin vecinos a la vista y con el mar a diez minutos caminando entre médanos.",
    ],
    amenities: ["wifi", "kitchen", "garden", "parking", "washer", "workspace", "coffee"],
    photos: photos("casa-del-bosque", [
      "Fachada de madera y vidrio al atardecer",
      "Vista lateral de la casa desde el jardín",
      "Living de doble altura",
      "Sala de estar con estufa",
      "Dormitorio en tonos neutros",
    ]),
    blocked: [1, 2, 9, 10, 11, 18, 19, 30, 31, 32, 33],
    checkIn: "16:00",
    checkOut: "11:00",
  },
  {
    slug: "estudio-valizas",
    type: "apartamento",
    title: "Estudio artesanal en Valizas",
    citySlug: "rocha",
    zoneSlug: "barra-de-valizas",
    guests: 2,
    bedrooms: 1,
    beds: 1,
    baths: 1,
    size: 40,
    price: 70,
    cleaning: 25,
    summary: "Un estudio luminoso para dos, a pasos de la feria artesanal y del arroyo Valizas.",
    description: [
      "Plantas, madera y un gran ventanal. Todo lo necesario, nada de más.",
      "Ideal para una escapada corta: la playa, las dunas y el camino a Cabo Polonio están a pocos minutos.",
    ],
    amenities: ["wifi", "kitchen", "workspace", "coffee"],
    photos: photos("estudio-valizas", [
      "Estudio con sofá y plantas",
      "Zona de estar junto a la ventana",
      "Mesa de comedor con sillas verdes",
      "Sillón de lectura amarillo",
      "Fachada del edificio",
    ]),
    blocked: [6, 7, 8, 14, 15, 26, 27, 28],
    checkIn: "15:00",
    checkOut: "11:00",
  },
  {
    slug: "apartamento-la-rambla",
    type: "apartamento",
    title: "Apartamento sobre la rambla",
    citySlug: "rocha",
    zoneSlug: "la-pedrera",
    guests: 4,
    bedrooms: 2,
    beds: 2,
    baths: 1,
    size: 90,
    price: 120,
    cleaning: 40,
    summary: "Frente a la rambla de La Pedrera, con la playa El Barco a una cuadra.",
    description: [
      "Un apartamento cálido con cocina abierta al comedor y dos dormitorios hacia el jardín interior, silenciosos incluso en enero.",
      "Restaurantes, cafeterías y el mirador de la barranca a pocos pasos.",
    ],
    amenities: ["wifi", "kitchen", "ac", "washer", "workspace", "tv"],
    photos: photos("apartamento-la-rambla", [
      "Living con sofá gris y estanterías",
      "Cocina blanca con mesada de mármol",
      "Comedor junto a la ventana",
      "Dormitorio con plantas",
      "Baño con bañera exenta",
    ]),
    blocked: [2, 3, 10, 11, 12, 13, 25, 26, 35, 36],
    checkIn: "15:00",
    checkOut: "11:00",
  },
  {
    slug: "casa-blanca-aguas-dulces",
    type: "casa",
    title: "Casa blanca frente al mar",
    citySlug: "rocha",
    zoneSlug: "aguas-dulces",
    guests: 6,
    bedrooms: 3,
    beds: 4,
    baths: 3,
    size: 200,
    price: 190,
    cleaning: 60,
    summary: "Una casa luminosa con piscina en primera línea del balneario más familiar de Rocha.",
    description: [
      "Planta abierta, vidrio de piso a techo y una piscina que continúa la línea del living.",
      "Tres dormitorios en suite y una terraza superior para mirar el mar al atardecer.",
    ],
    amenities: ["wifi", "kitchen", "ac", "pool", "terrace", "parking", "washer", "tv"],
    photos: photos("casa-blanca-aguas-dulces", [
      "Fachada blanca con piscina",
      "Piscina y terraza al atardecer",
      "Vista de la casa desde el jardín",
      "Living amplio en tonos claros",
      "Dormitorio con cabecero tapizado",
    ]),
    blocked: [4, 5, 6, 7, 16, 17, 28, 29, 30],
    checkIn: "16:00",
    checkOut: "10:00",
  },
  {
    slug: "villa-los-botes",
    type: "casa",
    title: "Villa sobre Los Botes",
    citySlug: "rocha",
    zoneSlug: "la-paloma",
    guests: 8,
    bedrooms: 4,
    beds: 5,
    baths: 4,
    size: 320,
    price: 380,
    cleaning: 110,
    summary: "Hormigón, vidrio y piscina desbordante sobre la playa Los Botes.",
    description: [
      "La casa se abre por completo hacia el mar: piscina, deck de madera y un living vidriado que parece flotar sobre la bahía.",
      "Cuatro dormitorios, todos con baño, y el centro de La Paloma a cinco minutos en auto.",
    ],
    amenities: ["wifi", "kitchen", "ac", "pool", "terrace", "garden", "parking", "washer"],
    photos: photos("villa-los-botes", [
      "Piscina y fachada al atardecer",
      "Villa blanca con piscina",
      "Escalera de vidrio abierta a la piscina",
      "Living con vista",
      "Dormitorio con ventanal",
    ]),
    blocked: [1, 2, 3, 8, 9, 20, 21, 22, 23, 34, 35],
    checkIn: "16:00",
    checkOut: "11:00",
  },
  {
    slug: "casa-la-viuda",
    type: "casa",
    title: "Casa de madera frente a La Viuda",
    citySlug: "rocha",
    zoneSlug: "punta-del-diablo",
    guests: 6,
    bedrooms: 3,
    beds: 4,
    baths: 2,
    size: 140,
    price: 210,
    cleaning: 60,
    summary: "Madera, vidrio y el sonido del mar: a cien metros de la arena de Playa de la Viuda.",
    description: [
      "Una casa de dos plantas pensada para mirar el océano. El living se abre a un deck orientado al este, ideal para el amanecer.",
      "A pie de los almacenes y restaurantes del pueblo, y a cinco minutos en auto del Parque Nacional de Santa Teresa.",
    ],
    amenities: ["wifi", "kitchen", "terrace", "parking", "washer", "coffee"],
    photos: photos("casa-la-viuda", [
      "Fachada de madera al atardecer",
      "Volumen de madera y deck",
      "Living luminoso con sofá",
      "Cocina abierta",
      "Dormitorio principal",
    ]),
    blocked: [2, 3, 4, 11, 12, 19, 20, 21, 33, 34],
    checkIn: "15:00",
    checkOut: "11:00",
  },
  {
    slug: "cabana-santa-teresa",
    type: "casa",
    title: "Cabaña entre pinos",
    citySlug: "rocha",
    zoneSlug: "punta-del-diablo",
    guests: 4,
    bedrooms: 2,
    beds: 2,
    baths: 1,
    size: 75,
    price: 120,
    cleaning: 40,
    summary: "Una cabaña oscura y cálida bajo los pinos, camino al Parque Nacional de Santa Teresa.",
    description: [
      "Estufa a leña, ventanales al bosque y una galería donde el tiempo pasa más despacio.",
      "Playa de los Pescadores queda a diez minutos caminando entre médanos.",
    ],
    amenities: ["wifi", "kitchen", "garden", "parking", "coffee"],
    photos: photos("cabana-santa-teresa", [
      "Cabaña iluminada de noche",
      "Living con ventanal al atardecer",
      "Rincón de estar con biblioteca",
      "Dormitorio con colcha naranja",
      "Baño luminoso",
    ]),
    blocked: [5, 6, 7, 14, 15, 26, 27],
    checkIn: "14:00",
    checkOut: "10:00",
  },
  {
    slug: "casa-playa-del-rivero",
    type: "casa",
    title: "Casa con piscina en Playa del Rivero",
    citySlug: "rocha",
    zoneSlug: "punta-del-diablo",
    guests: 8,
    bedrooms: 4,
    beds: 5,
    baths: 3,
    size: 220,
    price: 260,
    cleaning: 80,
    summary: "Piscina, parrillero y cuatro dormitorios a pasos de la playa de surf del pueblo.",
    description: [
      "Planta baja abierta hacia la piscina y el parrillero, con cocina de isla para cocinar en grupo.",
      "Cuatro dormitorios en planta alta, dos con vista al mar. Perfecta para familias o grupos de amigos.",
    ],
    amenities: ["wifi", "kitchen", "pool", "terrace", "parking", "washer", "tv"],
    photos: photos("casa-playa-del-rivero", [
      "Piscina con deck de madera",
      "Fachada de madera y vidrio",
      "Living de doble altura",
      "Cocina blanca con isla",
      "Dormitorio en tonos cálidos",
    ]),
    blocked: [1, 2, 8, 9, 10, 22, 23, 24, 25],
    checkIn: "16:00",
    checkOut: "11:00",
  },
  {
    slug: "casa-la-barranca",
    type: "casa",
    title: "Casa sobre la barranca",
    citySlug: "rocha",
    zoneSlug: "la-pedrera",
    guests: 5,
    bedrooms: 2,
    beds: 3,
    baths: 2,
    size: 120,
    price: 180,
    cleaning: 50,
    summary: "En lo alto de la barranca de La Pedrera, con la playa El Barco a sus pies.",
    description: [
      "Atardeceres sobre el océano desde el living y una estufa para las noches frescas de marzo.",
      "La rambla, las cafeterías y los restaurantes del pueblo quedan a pocos minutos caminando.",
    ],
    amenities: ["wifi", "kitchen", "terrace", "washer", "coffee"],
    photos: photos("casa-la-barranca", [
      "Casa de madera sobre la colina al atardecer",
      "Living con estufa",
      "Comedor junto a la ventana",
      "Dormitorio blanco",
      "Cocina blanca",
    ]),
    blocked: [3, 4, 5, 16, 17, 18, 29, 30],
    checkIn: "15:00",
    checkOut: "11:00",
  },
  {
    slug: "casa-el-desplayado",
    type: "casa",
    title: "Casa blanca frente a El Desplayado",
    citySlug: "rocha",
    zoneSlug: "la-pedrera",
    guests: 4,
    bedrooms: 2,
    beds: 2,
    baths: 2,
    size: 95,
    price: 150,
    cleaning: 45,
    summary: "Volúmenes blancos, luz plena y el mar abierto de El Desplayado.",
    description: [
      "Arquitectura sencilla y luminosa, con patio protegido del viento y ducha exterior.",
      "Ideal para dos parejas o una familia pequeña que busca tranquilidad cerca del pueblo.",
    ],
    amenities: ["wifi", "kitchen", "terrace", "parking", "workspace"],
    photos: photos("casa-el-desplayado", [
      "Fachada blanca minimalista",
      "Living con cuadros",
      "Living con ventanales en arco",
      "Dormitorio en tonos claros",
      "Rincón de trabajo",
    ]),
    blocked: [1, 9, 10, 11, 24, 25, 36, 37],
    checkIn: "15:00",
    checkOut: "11:00",
  },
  {
    slug: "casa-la-balconada",
    type: "casa",
    title: "Casa con piscina en La Balconada",
    citySlug: "rocha",
    zoneSlug: "la-paloma",
    guests: 8,
    bedrooms: 4,
    beds: 5,
    baths: 4,
    size: 260,
    price: 280,
    cleaning: 90,
    summary: "La casa más amplia de La Paloma, a dos cuadras de la playa La Balconada.",
    description: [
      "Piscina climatizada, living de doble altura y cuatro suites con baño propio.",
      "El centro de La Paloma, el puerto y el faro del Cabo Santa María quedan a cinco minutos.",
    ],
    amenities: ["wifi", "kitchen", "pool", "ac", "parking", "washer", "tv"],
    photos: photos("casa-la-balconada", [
      "Fachada con piscina",
      "Living abierto con vista al jardín",
      "Comedor con escalera",
      "Living con escalera de madera",
      "Baño de mármol",
    ]),
    blocked: [2, 3, 12, 13, 14, 20, 21, 31, 32],
    checkIn: "16:00",
    checkOut: "11:00",
  },
  {
    slug: "apartamento-bahia-grande",
    type: "apartamento",
    title: "Apartamento frente a Bahía Grande",
    citySlug: "rocha",
    zoneSlug: "la-paloma",
    guests: 4,
    bedrooms: 2,
    beds: 2,
    baths: 1,
    size: 70,
    price: 110,
    cleaning: 35,
    summary: "Un apartamento sereno con terraza al mar sobre la bahía más calma de La Paloma.",
    description: [
      "Vista abierta a Bahía Grande desde la terraza y el living. Agua tranquila, ideal para niños.",
      "Servicios todo el año: supermercado, farmacia y restaurantes a una cuadra.",
    ],
    amenities: ["wifi", "kitchen", "terrace", "elevator", "ac", "tv"],
    photos: photos("apartamento-bahia-grande", [
      "Terraza con piscina y vista al mar",
      "Living con sofá gris",
      "Living con alfombra",
      "Sofá con almohadones",
      "Living con estantería",
    ]),
    blocked: [4, 5, 6, 13, 27, 28, 29],
    checkIn: "15:00",
    checkOut: "10:00",
  },
  {
    slug: "casa-de-las-dunas",
    type: "casa",
    title: "Casa de las dunas",
    citySlug: "rocha",
    zoneSlug: "barra-de-valizas",
    guests: 6,
    bedrooms: 3,
    beds: 4,
    baths: 2,
    size: 130,
    price: 140,
    cleaning: 45,
    summary: "Deck de madera junto al arroyo Valizas, con las dunas del Cerro de la Buena Vista enfrente.",
    description: [
      "Una casa abierta al paisaje: deck con reposeras, living luminoso y escalera de madera hacia los dormitorios.",
      "A pocos minutos de la feria artesanal y del cruce a pie hacia Cabo Polonio por las dunas.",
    ],
    amenities: ["wifi", "kitchen", "terrace", "garden", "parking"],
    photos: photos("casa-de-las-dunas", [
      "Deck con reposeras al anochecer",
      "Fachada de madera y vidrio",
      "Escalera de madera y luz natural",
      "Rincón de estar con plantas",
      "Vista exterior de la casa",
    ]),
    blocked: [1, 2, 3, 10, 11, 17, 18, 30, 31],
    checkIn: "15:00",
    checkOut: "11:00",
  },
];

export function getProperty(slug: string) {
  return properties.find((p) => p.slug === slug);
}

export function currencyOf(p: Pick<Property, "citySlug">): Currency {
  return getCity(p.citySlug)?.currency ?? "USD";
}

export function locationLabel(p: Property) {
  return `${getZone(p.citySlug, p.zoneSlug)?.name}, ${getCity(p.citySlug)?.name}`;
}

/** Same city first, then same type, then closest in price. */
export function similarTo(p: Property, limit = 8) {
  return properties
    .filter((o) => o.slug !== p.slug)
    .map((o) => ({
      o,
      score:
        (o.citySlug === p.citySlug ? 4 : 0) +
        (o.zoneSlug === p.zoneSlug ? 2 : 0) +
        (o.type === p.type ? 1 : 0) -
        Math.abs(o.guests - p.guests) * 0.1,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ o }) => o);
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function specLine(p: Pick<Property, "guests" | "bedrooms" | "baths">) {
  return [
    plural(p.guests, "huésped", "huéspedes"),
    plural(p.bedrooms, "dormitorio", "dormitorios"),
    plural(p.baths, "baño", "baños"),
  ].join(" · ");
}

export { plural };
