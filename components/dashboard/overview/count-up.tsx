"use client"

import { useEffect } from "react"
import { motion, useReducedMotion, useSpring, useTransform } from "framer-motion"

import { cn } from "@/lib/utils"

const integer = new Intl.NumberFormat("en-SG", { maximumFractionDigits: 0 })

/** Whole numbers with thousands separators. */
export const formatCount = (value: number) => integer.format(Math.round(value))

interface CountUpProps {
  value: number
  /** Formats each animated frame; defaults to a rounded integer. */
  format?: (value: number) => string
  /** Exact text announced to assistive tech (defaults to the formatted value). */
  label?: string
  className?: string
}

/**
 * A figure that counts up from zero on first show and glides to new values.
 * Screen readers get the final value only; reduced motion jumps straight to it.
 */
export function CountUp({ value, format = formatCount, label, className }: CountUpProps) {
  const reduce = useReducedMotion()
  const spring = useSpring(0, { stiffness: 55, damping: 18, mass: 0.8 })
  const text = useTransform(spring, (v) => format(v))

  useEffect(() => {
    if (reduce) spring.jump(value)
    else spring.set(value)
  }, [value, reduce, spring])

  return (
    <span className={cn("tabular-nums", className)}>
      <motion.span aria-hidden>{text}</motion.span>
      <span className="sr-only">{label ?? format(value)}</span>
    </span>
  )
}
