import { Wordmark } from "./brand";
import { CategoryNavLinks, SignInLink } from "./site-nav";

/** Top navigation for every page except the catalog (which owns its filter state). */
export function SiteHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className="nav-material sticky top-0 z-40">
      <div className="mx-auto max-w-[1280px] px-3 sm:px-6 md:px-12">
        <div className="flex h-16 items-center justify-between gap-6 md:grid md:grid-cols-[1fr_auto_1fr]">
          <Wordmark />
          <CategoryNavLinks groupId="nav-desktop" className="hidden md:flex" />
          <div className="flex justify-end">
            <SignInLink />
          </div>
        </div>
        <CategoryNavLinks groupId="nav-mobile" className="-mx-3 sm:-mx-6 px-3 sm:px-6 pb-3 md:hidden" />
        {children}
      </div>
    </header>
  );
}

/** Quiet editorial shell for secondary pages (legal, help, admin). */
export function InfoPage({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-3 sm:px-6 py-8 sm:py-16 md:px-12">
        <div className="max-w-[680px]">
          {eyebrow && <p className="pb-1 text-[15px] text-ink-2">{eyebrow}</p>}
          <h1 className="display text-[34px] font-semibold md:text-[48px]">{title}</h1>
          <div className="flex flex-col gap-4 pt-4 sm:pt-8 text-[17px] leading-relaxed text-ink-2">
            {children}
          </div>
        </div>
      </main>
    </>
  );
}
