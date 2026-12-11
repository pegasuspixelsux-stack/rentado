import type { Metadata } from "next";
import { InfoPage } from "@/components/site-header";

export const metadata: Metadata = { title: "Preguntas frecuentes — Rentado" };

const faqs = [
  ["¿Necesito una cuenta para reservar?", "No. Basta con tu nombre, un teléfono o WhatsApp y un correo."],
  [
    "¿Cuándo se cobra la reserva?",
    "Nada se cobra al solicitarla. El anfitrión te indicará el pago al confirmar.",
  ],
  [
    "¿Cómo funcionan las ofertas?",
    "Se aplican solas en el carrito cuando tu estancia alcanza el mínimo de noches.",
  ],
  [
    "¿Hay electricidad en Cabo Polonio?",
    "No hay red eléctrica: los ranchos usan energía solar y el acceso es en 4x4.",
  ],
];

export default function FaqPage() {
  return (
    <InfoPage eyebrow="Ayuda" title="Preguntas frecuentes">
      <dl className="flex flex-col">
        {faqs.map(([q, a]) => (
          <div key={q} className="hairline-b py-5">
            <dt className="font-semibold text-ink">{q}</dt>
            <dd className="pt-1 text-[15px]">{a}</dd>
          </div>
        ))}
      </dl>
    </InfoPage>
  );
}
