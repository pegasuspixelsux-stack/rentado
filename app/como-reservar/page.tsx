import type { Metadata } from "next";
import { InfoPage } from "@/components/site-header";

export const metadata: Metadata = { title: "Cómo reservar — Rentado" };

const steps = [
  ["Elige destino y fechas", "Filtra por ciudad o balneario, fechas y número de huéspedes."],
  ["Revisa el total", "El carrito muestra tarifa por noche, limpieza, ofertas y total antes de reservar."],
  ["Deja tus datos", "Nombre, WhatsApp o teléfono y correo. Sin crear cuenta."],
  ["Recibe la confirmación", "El anfitrión te escribe para confirmar y coordinar la llegada."],
];

export default function HowToBookPage() {
  return (
    <InfoPage eyebrow="Ayuda" title="Cómo reservar">
      <ol className="flex flex-col gap-3">
        {steps.map(([title, body], i) => (
          <li key={title} className="flex gap-4 rounded-[20px] bg-grouped p-5">
            <span className="tnum grid size-8 shrink-0 place-items-center rounded-full bg-ink text-[15px] font-semibold text-white">
              {i + 1}
            </span>
            <div>
              <p className="font-semibold text-ink">{title}</p>
              <p className="text-[15px]">{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </InfoPage>
  );
}
