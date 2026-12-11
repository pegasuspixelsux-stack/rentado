import type { Metadata } from "next";
import { InfoPage } from "@/components/site-header";

export const metadata: Metadata = { title: "Términos de uso — Rentado" };

export default function TermsPage() {
  return (
    <InfoPage eyebrow="Legal" title="Términos de uso">
      <p>
        Al solicitar una reserva en Rentado, el anfitrión la confirma por WhatsApp o correo electrónico. La
        reserva queda firme cuando recibes esa confirmación.
      </p>
      <p>
        Los precios se muestran por noche en dólares estadounidenses. La limpieza se cobra una vez por
        estancia y las ofertas se aplican automáticamente cuando se cumple el mínimo de noches.
      </p>
      <p>Los horarios de llegada y salida de cada alojamiento figuran en su ficha.</p>
    </InfoPage>
  );
}
