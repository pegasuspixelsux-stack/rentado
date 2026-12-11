"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { easeOut } from "@/lib/motion";

type Props = {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max: number;
  label?: string;
  hint?: string;
};

export function GuestStepper({ value, onChange, min = 1, max, label = "Huéspedes", hint }: Props) {
  return (
    <div className="flex items-center justify-between gap-4" data-testid="guest-stepper">
      <div className="min-w-0">
        <p className="text-[15px] font-medium">{label}</p>
        {hint && <p className="text-[13px] text-ink-2">{hint}</p>}
      </div>
      <div className="flex items-center gap-3">
        <StepButton
          label="Quitar huésped"
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
        >
          <Minus className="size-4" strokeWidth={1.5} />
        </StepButton>
        <span
          className="tnum relative w-6 overflow-hidden text-center text-[17px] font-medium"
          aria-live="polite"
          data-testid="guest-count"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={value}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.24, ease: easeOut }}
              className="inline-block"
            >
              {value}
            </motion.span>
          </AnimatePresence>
        </span>
        <StepButton
          label="Añadir huésped"
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
        >
          <Plus className="size-4" strokeWidth={1.5} />
        </StepButton>
      </div>
    </div>
  );
}

function StepButton({
  children,
  disabled,
  onClick,
  label,
}: {
  children: React.ReactNode;
  disabled: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      whileTap={disabled ? undefined : { scale: 0.92 }}
      disabled={disabled}
      onClick={onClick}
      className="grid size-9 place-items-center rounded-full bg-white text-ink shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)] transition-colors hover:shadow-[inset_0_0_0_1px_rgba(0,0,0,0.3)] disabled:text-ink-3/40 disabled:shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)]"
    >
      {children}
    </motion.button>
  );
}
