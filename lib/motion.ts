import type { Transition } from "framer-motion";

/** Crisp, non-bouncy spring used for every interactive surface. */
export const spring: Transition = {
  type: "spring",
  stiffness: 450,
  damping: 35,
  mass: 0.8,
};

/** Apple's signature ease-out. */
export const easeOut = [0.22, 1, 0.36, 1] as const;

export const fade: Transition = { duration: 0.32, ease: easeOut };

export const tap = { scale: 0.98 };
