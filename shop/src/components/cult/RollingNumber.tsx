// Adapted from "Rolling Number" of Cult UI (https://www.cult-ui.com), MIT licence: see THIRD_PARTY_NOTICES.md
// Changes: no animation when the person asked for reduced motion, and a text format for prices.
import { useEffect } from "react";
import { motion, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";

type RollingNumberProps = {
  value: number;
  mass?: number;
  stiffness?: number;
  damping?: number;
  precision?: number;
  format?: (value: number) => string;
};

// A number that rolls to its new value instead of jumping
export function RollingNumber({
  value,
  mass = 0.8,
  stiffness = 75,
  damping = 15,
  precision = 0,
  format = (num) => num.toLocaleString(),
}: RollingNumberProps) {
  const reduceMotion = useReducedMotion();
  const spring = useSpring(value, { mass, stiffness, damping });
  const display: MotionValue<string> = useTransform(spring, (current) =>
    format(parseFloat(current.toFixed(precision))),
  );

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  if (reduceMotion) return <span>{format(value)}</span>;
  return <motion.span>{display}</motion.span>;
}
