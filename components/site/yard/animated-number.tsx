"use client";

import { motion, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { formatNumber } from "./status";

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  className?: string;
}

/**
 * A tabular number that glides to each new reading. With reduced motion it
 * jumps straight to the value.
 */
export function AnimatedNumber({ value, decimals = 0, className }: AnimatedNumberProps) {
  const reduce = useReducedMotion();
  const spring = useSpring(value, { stiffness: 70, damping: 20, mass: 0.7 });
  const text = useTransform(spring, (v) => formatNumber(v, decimals));

  useEffect(() => {
    if (reduce) spring.jump(value);
    else spring.set(value);
  }, [value, reduce, spring]);

  return <motion.span className={cn("tabular-nums", className)}>{text}</motion.span>;
}
