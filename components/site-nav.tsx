"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutGroup, motion } from "framer-motion";
import {
  Building2,
  Compass,
  ConciergeBell,
  House,
  LayoutGrid,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { spring, tap } from "@/lib/motion";

export type Category = "todos" | "casas" | "apartamentos" | "experiencias" | "servicios";

export const categories: { id: Category; label: string; icon: LucideIcon }[] = [
  { id: "todos", label: "Todos", icon: LayoutGrid },
  { id: "casas", label: "Casas", icon: House },
  { id: "apartamentos", label: "Apartamentos", icon: Building2 },
  { id: "experiencias", label: "Experiencias", icon: Compass },
  { id: "servicios", label: "Servicios", icon: ConciergeBell },
];

const CATEGORY_KEY = "rentado:category";

export function loadCategory(): Category | null {
  try {
    const c = sessionStorage.getItem(CATEGORY_KEY);
    sessionStorage.removeItem(CATEGORY_KEY);
    return categories.some((x) => x.id === c) ? (c as Category) : null;
  } catch {
    return null;
  }
}

/** Top-nav categories on pages other than the catalog: go back to it with the category chosen. */
export function CategoryNavLinks({ className = "", groupId }: { className?: string; groupId: string }) {
  const router = useRouter();
  return (
    <CategoryNav
      active={null}
      groupId={groupId}
      className={className}
      onChange={(c) => {
        try {
          sessionStorage.setItem(CATEGORY_KEY, c);
        } catch {}
        router.push("/");
      }}
    />
  );
}

export function CategoryNav({
  active,
  onChange,
  className = "",
  groupId,
}: {
  groupId: string;
  active: Category | null;
  onChange: (c: Category) => void;
  className?: string;
}) {
  return (
    <LayoutGroup id={groupId}>
      <nav
        aria-label="Categorías"
        className={`no-scrollbar flex items-center gap-1 overflow-x-auto ${className}`}
      >
        {categories.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <motion.button
              key={id}
              type="button"
              whileTap={tap}
              onClick={() => onChange(id)}
              aria-current={isActive ? "page" : undefined}
              data-testid={`category-${id}`}
              className={`relative flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                isActive ? "text-white" : "text-white/70 hover:text-white"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="category-pill"
                  transition={spring}
                  className="absolute inset-0 rounded-full bg-white/15"
                />
              )}
              <Icon className="relative size-4" strokeWidth={1.5} aria-hidden />
              <span className="relative">{label}</span>
            </motion.button>
          );
        })}
      </nav>
    </LayoutGroup>
  );
}

export function SignInLink() {
  return (
    <Link
      href="/acceso"
      className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium text-white transition-colors duration-200 hover:bg-white/10"
      data-testid="sign-in"
    >
      <UserRound className="size-[18px]" strokeWidth={1.5} aria-hidden />
      Iniciar sesión
    </Link>
  );
}
