"use client";

import { useEffect } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { easeOut } from "@/lib/motion";

/** A tabular number that rolls to its new value instead of jumping. */
export function AnimatedNumber({
  value,
  format,
  className,
  testId,
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
  testId?: string;
}) {
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => format(Math.round(v)));
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration: 0.5, ease: easeOut });
    return () => controls.stop();
  }, [mv, value, reduce]);

  return (
    <motion.span className={`tnum ${className ?? ""}`} data-testid={testId} data-value={value}>
      {text}
    </motion.span>
  );
}
