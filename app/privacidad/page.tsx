import type { Metadata } from "next";
import { InfoPage } from "@/components/site-header";

export const metadata: Metadata = { title: "Política de privacidad — Rentado" };

export default function PrivacyPage() {
  return (
    <InfoPage eyebrow="Legal" title="Política de privacidad">
      <p>
        Solo pedimos los datos necesarios para gestionar tu reserva: nombre, teléfono o WhatsApp, correo
        electrónico y, si quieres, una nota sobre tu llegada.
      </p>
      <p>
        Usamos esos datos para confirmar la estancia y coordinar la entrega de llaves con el anfitrión. No los
        vendemos ni los compartimos con terceros con fines publicitarios.
      </p>
      <p>
        Puedes pedir que corrijamos o eliminemos tus datos en cualquier momento escribiendo a
        pegasus.pixels.ux@gmail.com.
      </p>
    </InfoPage>
  );
}
