import Link from "next/link";

/** Rentado mark: a roofline inside a soft square, drawn on the same 1.5px stroke as the icons. */
export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden>
      <rect x="1.75" y="1.75" width="24.5" height="24.5" rx="7.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M8 14.25 14 9l6 5.25M10.25 12.5V19h7.5v-6.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Rentado, inicio" data-testid="wordmark">
      <LogoMark />
      <span className="display text-[21px] font-semibold">Rentado</span>
    </Link>
  );
}
