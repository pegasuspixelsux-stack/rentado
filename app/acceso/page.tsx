import type { Metadata } from "next";
import Link from "next/link";
import { UserRound } from "lucide-react";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Iniciar sesión — Rentado" };

export default function SignInPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[1280px] flex-1 items-center justify-center px-3 sm:px-6 py-8 sm:py-16 md:px-12">
        <div className="flex w-full max-w-[420px] flex-col items-center rounded-[20px] bg-grouped px-8 py-12 text-center">
          <UserRound className="size-8 text-ink" strokeWidth={1.5} aria-hidden />
          <h1 className="display pt-4 text-[28px] font-semibold">Cuentas de huésped</h1>
          <p className="pt-2 text-[15px] text-ink-2">
            Muy pronto podrás guardar alojamientos y ver tus reservas aquí. Mientras tanto, reservar no
            requiere cuenta.
          </p>
          <Link
            href="/"
            className="mt-8 rounded-full bg-ink px-3 sm:px-6 py-3 text-[15px] font-medium text-white transition-colors hover:bg-black"
          >
            Ver alojamientos
          </Link>
        </div>
      </main>
    </>
  );
}
