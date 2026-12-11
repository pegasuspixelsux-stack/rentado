import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { InfoPage } from "@/components/site-header";

export const metadata: Metadata = { title: "Administración — Rentado", robots: { index: false } };

export default function AdminPage() {
  return (
    <InfoPage eyebrow="Acceso restringido" title="Administración">
      <div className="flex items-start gap-3 rounded-[20px] bg-grouped p-6">
        <Lock className="mt-1 size-5 shrink-0 text-ink" strokeWidth={1.5} aria-hidden />
        <p>
          Este espacio es solo para el equipo de Rentado y los anfitriones. El panel de gestión de
          alojamientos, calendarios y reservas estará disponible aquí próximamente.
        </p>
      </div>
    </InfoPage>
  );
}
