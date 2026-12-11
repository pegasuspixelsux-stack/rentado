import Link from "next/link";
import { Lock, Mail, MapPin, Phone } from "lucide-react";
import { LogoMark } from "./brand";

const PHONE_DISPLAY = "091 028 324";
const PHONE_E164 = "+59891028324";
const EMAIL = "pegasus.pixels.ux@gmail.com";

/* Brand glyphs (lucide 1.x ships none), drawn on the same 1.5px stroke grid. */
const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" className="size-[18px]" {...stroke} aria-hidden>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="3.75" />
    <circle cx="17.1" cy="6.9" r="0.4" fill="currentColor" />
  </svg>
);
const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="size-[18px]" {...stroke} aria-hidden>
    <path d="M14.5 21v-7.5h2.75l.5-3.25H14.5V8.4c0-.95.45-1.65 1.75-1.65h1.6V3.9A19 19 0 0 0 15.4 3.75c-2.6 0-4.3 1.55-4.3 4.4v2.1H8.25v3.25h2.85V21" />
  </svg>
);
const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" className="size-[18px]" {...stroke} aria-hidden>
    <path d="M4 20.25 5.2 16.4A8.25 8.25 0 1 1 8.4 19.3Z" />
    <path d="M9.25 8.5c-.2 2.9 2.95 6.15 6.1 6.1l.9-1.35-1.85-1.05-.95.75a4.5 4.5 0 0 1-2-2l.75-.95-1.05-1.85Z" />
  </svg>
);
const YouTubeIcon = () => (
  <svg viewBox="0 0 24 24" className="size-[18px]" {...stroke} aria-hidden>
    <rect x="2.75" y="5.25" width="18.5" height="13.5" rx="4" />
    <path d="m10.25 9.25 4.5 2.75-4.5 2.75Z" />
  </svg>
);

// Social handles: replace the hrefs with Rentado's own profiles when they exist.
const social = [
  { label: "Instagram", href: "https://www.instagram.com/", icon: InstagramIcon },
  { label: "Facebook", href: "https://www.facebook.com/", icon: FacebookIcon },
  { label: "WhatsApp", href: `https://wa.me/${PHONE_E164.slice(1)}`, icon: WhatsAppIcon },
  { label: "YouTube", href: "https://www.youtube.com/", icon: YouTubeIcon },
];

const navigation = [
  { label: "Explorar propiedades", href: "/" },
  { label: "Zonas", href: "/zonas" },
  { label: "Cómo reservar", href: "/como-reservar" },
  { label: "Preguntas frecuentes", href: "/preguntas-frecuentes" },
];

const link = "text-white/75 transition-[color,opacity] duration-150 hover:text-white";

function ColumnTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="pb-4 text-[13px] font-semibold text-white">{children}</h2>;
}

export function SiteFooter() {
  return (
    <footer className="nav-surface" data-testid="site-footer">
      <div className="mx-auto max-w-[1280px] px-3 sm:px-6 pb-5 sm:pb-10 pt-8 sm:pt-16 md:px-12">
        <div className="grid grid-cols-1 gap-5 sm:gap-10 pb-6 sm:pb-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* 1 · Brand */}
          <div data-footer-col="brand" className="flex flex-col gap-3">
            <Link href="/" className="flex items-center gap-2 text-white" aria-label="Rentado, inicio">
              <LogoMark />
              <span className="display text-[21px] font-semibold">Rentado</span>
            </Link>
            <p className="max-w-[30ch] text-[15px] text-white/75">
              Casas para quedarse en la costa de Rocha.
            </p>
          </div>
          {/* 2 · Social */}
          <div data-footer-col="social">
            <ColumnTitle>Síguenos</ColumnTitle>
            <ul className="flex gap-2">
              {social.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid size-9 place-items-center rounded-full bg-white/10 text-white transition-[background-color,transform] duration-150 hover:bg-white/20 active:scale-[0.96]"
                  >
                    <Icon />
                  </a>
                </li>
              ))}
            </ul>
            <p className="max-w-[28ch] pt-4 text-[13px] leading-relaxed text-white/60">
              Novedades, casas nuevas y escapadas de temporada.
            </p>
          </div>

          {/* 3 · Navigation */}
          <nav data-footer-col="navigation" aria-label="Pie de página">
            <ColumnTitle>Navegación</ColumnTitle>
            <ul className="flex flex-col gap-3 text-[15px]">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={link}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* 4 · Contact */}
          <div data-footer-col="contact">
            <ColumnTitle>Contacto</ColumnTitle>
            <ul className="flex flex-col gap-3 text-[15px]">
              <li className="flex items-start gap-2.5 text-white/75">
                <MapPin className="mt-[3px] size-4 shrink-0" strokeWidth={1.5} aria-hidden />
                <span>Punta del Este, Maldonado, Uruguay</span>
              </li>
              <li>
                <a
                  href={`tel:${PHONE_E164}`}
                  className={`flex items-center gap-2.5 ${link}`}
                  data-testid="footer-phone"
                >
                  <Phone className="size-4 shrink-0" strokeWidth={1.5} aria-hidden />
                  <span className="tnum">{PHONE_DISPLAY}</span>
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${PHONE_E164.slice(1)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2.5 ${link}`}
                >
                  <WhatsAppIcon />
                  <span>Escríbenos por WhatsApp</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${EMAIL}`} className={`flex items-center gap-2.5 break-all ${link}`}>
                  <Mail className="size-4 shrink-0" strokeWidth={1.5} aria-hidden />
                  <span>{EMAIL}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal & admin */}
        <div
          className="flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/70 sm:flex-row"
          data-testid="footer-legal"
        >
          <p>
            © <span className="tnum">2026</span> Rentado. Todos los derechos reservados.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Link href="/privacidad" className="transition-colors duration-150 hover:text-white">
              Política de privacidad
            </Link>
            <Link href="/terminos" className="transition-colors duration-150 hover:text-white">
              Términos de uso
            </Link>
            <Link
              href="/admin"
              className="flex items-center gap-1 text-white/45 transition-colors duration-150 hover:text-white/80"
              data-testid="footer-admin"
            >
              <Lock className="size-3" strokeWidth={1.5} aria-hidden />
              Administración
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
