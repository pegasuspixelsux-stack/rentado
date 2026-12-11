import {
  AirVent,
  Car,
  Coffee,
  CookingPot,
  Laptop,
  MoveVertical,
  Sun,
  Trees,
  Tv,
  WashingMachine,
  Waves,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import type { AmenityKey } from "@/lib/properties";

const amenityMap: Record<AmenityKey, { icon: LucideIcon; label: string }> = {
  wifi: { icon: Wifi, label: "Wifi de fibra" },
  kitchen: { icon: CookingPot, label: "Cocina equipada" },
  ac: { icon: AirVent, label: "Aire acondicionado" },
  workspace: { icon: Laptop, label: "Zona de trabajo" },
  washer: { icon: WashingMachine, label: "Lavadora" },
  parking: { icon: Car, label: "Estacionamiento" },
  pool: { icon: Waves, label: "Piscina" },
  terrace: { icon: Sun, label: "Terraza" },
  garden: { icon: Trees, label: "Jardín" },
  elevator: { icon: MoveVertical, label: "Ascensor" },
  tv: { icon: Tv, label: "Televisión" },
  coffee: { icon: Coffee, label: "Cafetera espresso" },
};

export function Amenities({ items }: { items: AmenityKey[] }) {
  return (
    <ul className="grid grid-cols-1 gap-x-4 sm:gap-x-8 gap-y-4 sm:grid-cols-2">
      {items.map((key) => {
        const { icon: Icon, label } = amenityMap[key];
        return (
          <li key={key} className="flex items-center gap-3 text-[15px]">
            <Icon className="size-5 shrink-0 text-ink" strokeWidth={1.5} aria-hidden />
            {label}
          </li>
        );
      })}
    </ul>
  );
}
